import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  hasAal2: vi.fn(),
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  update: vi.fn(),
  maybeSingle: vi.fn(),
  allowPost: vi.fn(),
  allowTransport: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("../../../../lib/auth/http", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../../lib/auth/http")>();
  return {
    ...actual,
    authResponse: (status: number, body: unknown, source?: Response) => {
      const response = Response.json(body, { status });
      source?.headers.forEach((value, name) => {
        response.headers.set(name, value);
      });
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    },
    isAllowedAuthPost: mocks.allowPost,
    isAllowedAuthPostTransport: mocks.allowTransport,
  };
});
vi.mock("../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.hasAal2,
}));
vi.mock("../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));

const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const PATCH = route?.PATCH ?? (async () => new Response(null, { status: 501 }));
const id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const origin = "http://127.0.0.1:3000";
const query = {
  select: mocks.select,
  eq: mocks.eq,
  maybeSingle: mocks.maybeSingle,
  update: mocks.update,
};
const client = { from: mocks.from };
function request(body: string, unitId = id, contentType = "application/json") {
  return new NextRequest(`${origin}/api/units/${unitId}`, {
    method: "PATCH",
    headers: {
      Host: "127.0.0.1:3000",
      Origin: origin,
      "Sec-Fetch-Site": "same-origin",
      "Content-Type": contentType,
    },
    body,
  });
}
beforeEach(() => {
  mocks.hasAal2.mockReset().mockResolvedValue(true);
  mocks.authorize.mockReset().mockResolvedValue({ serverResolved: true });
  mocks.createClient.mockReset().mockReturnValue(client);
  mocks.allowPost.mockReset().mockReturnValue(true);
  mocks.allowTransport.mockReset().mockReturnValue(true);
  mocks.from.mockReset().mockReturnValue(query);
  mocks.update.mockReset().mockReturnValue(query);
  mocks.eq.mockReset().mockReturnValue(query);
  mocks.select.mockReset().mockReturnValue(query);
  mocks.maybeSingle
    .mockReset()
    .mockResolvedValue({ data: { id }, error: null });
});
describe("PATCH /api/units/[unitId]", () => {
  it("requires both permissions for combined metadata and status updates", async () => {
    const response = await PATCH(
      request('{"name":"Unidade B","code":null,"status":"inactive"}'),
      { params: Promise.resolve({ unitId: id }) },
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, unitId: id });
    expect(mocks.authorize).toHaveBeenNthCalledWith(1, client, {
      permissionCode: "institution.units.metadata.update",
      scope: { type: "institution" },
    });
    expect(mocks.authorize).toHaveBeenNthCalledWith(2, client, {
      permissionCode: "institution.units.status.update",
      scope: { type: "institution" },
    });
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({
      name: "Unidade B",
      code: null,
      status: "inactive",
    });
    expect(mocks.eq).toHaveBeenCalledExactlyOnceWith("id", id);
  });
  it("denies a combined update before database access when status permission is missing", async () => {
    mocks.authorize
      .mockResolvedValueOnce({ serverResolved: true })
      .mockResolvedValueOnce(null);

    const response = await PATCH(
      request('{"name":"Unidade B","status":"inactive"}'),
      { params: Promise.resolve({ unitId: id }) },
    );

    expect(response.status).toBe(403);
    expect(mocks.authorize).toHaveBeenNthCalledWith(1, client, {
      permissionCode: "institution.units.metadata.update",
      scope: { type: "institution" },
    });
    expect(mocks.authorize).toHaveBeenNthCalledWith(2, client, {
      permissionCode: "institution.units.status.update",
      scope: { type: "institution" },
    });
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("requires only metadata permission for name/code and denies before table access", async () => {
    mocks.authorize.mockResolvedValueOnce(null);
    const response = await PATCH(request('{"name":"Unidade B"}'), {
      params: Promise.resolve({ unitId: id }),
    });
    expect(response.status).toBe(403);
    expect(mocks.authorize).toHaveBeenCalledExactlyOnceWith(client, {
      permissionCode: "institution.units.metadata.update",
      scope: { type: "institution" },
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("requires status permission for status changes and denies before table access", async () => {
    mocks.authorize.mockResolvedValueOnce(null);
    const response = await PATCH(request('{"status":"inactive"}'), {
      params: Promise.resolve({ unitId: id }),
    });
    expect(response.status).toBe(403);
    expect(mocks.authorize).toHaveBeenNthCalledWith(1, client, {
      permissionCode: "institution.units.status.update",
      scope: { type: "institution" },
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("normalizes an uppercase UUID before query and response checks", async () => {
    const uppercaseId = id.toUpperCase();
    const response = await PATCH(request('{"code":"UA-02"}', uppercaseId), {
      params: Promise.resolve({ unitId: uppercaseId }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, unitId: id });
    expect(mocks.eq).toHaveBeenCalledExactlyOnceWith("id", id);
  });
  it("rejects origin/transport, non JSON, malformed or forged body and invalid UUID before auth", async () => {
    mocks.allowPost.mockReturnValueOnce(false);
    expect(
      (
        await PATCH(request('{"name":"X"}'), {
          params: Promise.resolve({ unitId: id }),
        })
      ).status,
    ).toBe(403);
    mocks.allowTransport.mockReturnValueOnce(false);
    expect(
      (
        await PATCH(request('{"name":"X"}'), {
          params: Promise.resolve({ unitId: id }),
        })
      ).status,
    ).toBe(403);
    for (const [body, path, type] of [
      ["{", id, "application/json"],
      ['{"name":"X"}', id, "text/plain"],
      ['{"name":"X","id":"forged"}', id, "application/json"],
      ['{"status":"archived"}', id, "application/json"],
      ['{"name":"X"}', "bad", "application/json"],
    ]) {
      const response = await PATCH(request(body, path, type), {
        params: Promise.resolve({ unitId: path }),
      });
      expect(response.status).toBe(400);
    }
    expect(mocks.hasAal2).not.toHaveBeenCalled();
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("denies AAL1 and missing permission before querying tables", async () => {
    mocks.hasAal2.mockResolvedValueOnce(false);
    expect(
      (
        await PATCH(request('{"name":"X"}'), {
          params: Promise.resolve({ unitId: id }),
        })
      ).status,
    ).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
    mocks.authorize.mockResolvedValueOnce(null);
    expect(
      (
        await PATCH(request('{"name":"X"}'), {
          params: Promise.resolve({ unitId: id }),
        })
      ).status,
    ).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("returns 404 for missing unit and 409 for duplicate code", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null });
    expect(
      (
        await PATCH(request('{"name":"X"}'), {
          params: Promise.resolve({ unitId: id }),
        })
      ).status,
    ).toBe(404);
    mocks.maybeSingle.mockResolvedValueOnce({
      data: null,
      error: { code: "23505" },
    });
    expect(
      (
        await PATCH(request('{"code":"DUP"}'), {
          params: Promise.resolve({ unitId: id }),
        })
      ).status,
    ).toBe(409);
  });
});
