import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  allowedPost: vi.fn(),
  allowedTransport: vi.fn(),
  hasAal2: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("../../../../../../lib/auth/http", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../../../../lib/auth/http")>();
  return {
    ...actual,
    isAllowedAuthPost: mocks.allowedPost,
    isAllowedAuthPostTransport: mocks.allowedTransport,
  };
});
vi.mock("../../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.hasAal2,
}));
vi.mock("../../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));
const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const PATCH = route?.PATCH ?? (async () => new Response(null, { status: 501 }));
const origin = "http://127.0.0.1:3000",
  unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  channelId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  userId = "11111111-1111-4111-8111-111111111111",
  routeClient = { from: mocks.from };
function query(result: unknown) {
  const q: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const k of ["select", "eq", "update"]) q[k] = vi.fn(() => q);
  q.maybeSingle = vi.fn().mockResolvedValue(result);
  return q;
}
let unitQuery: ReturnType<typeof query>;
function request(body: unknown) {
  return new NextRequest(
    `${origin}/api/units/${unitId}/contact-channels/${channelId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Host: "127.0.0.1:3000",
        Origin: origin,
      },
      body: JSON.stringify(body),
    },
  );
}
const context = (id = channelId, unit = unitId) => ({
  params: Promise.resolve({ unitId: unit, channelId: id }),
});
beforeEach(() => {
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.hasAal2.mockReset().mockResolvedValue(true);
  mocks.authorize
    .mockReset()
    .mockResolvedValue({ serverResolved: true, subjectId: userId });
  unitQuery = query({ data: { id: unitId }, error: null });
  mocks.from
    .mockReset()
    .mockImplementation((table: string) =>
      table === "units" ? unitQuery : query({ data: null, error: null }),
    );
  mocks.createClient.mockReset().mockReturnValue(routeClient);
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://dev-project.supabase.co");
  vi.stubEnv(
    "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
    "dev-project.supabase.co",
  );
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ["sb", "publishable", "abcdefghijklmnopqrstuv", "12345678"].join("_"),
  );
});
afterEach(() => vi.unstubAllEnvs());
describe("PATCH contact channel", () => {
  it("rejects unknown fields, missing version, and invalid updates", async () => {
    for (const body of [
      { name: "Telefone" },
      { version: 1, id: channelId },
      { version: 1, status: "draft" },
      { version: 1, name: " " },
    ])
      expect((await PATCH(request(body), context())).status).toBe(400);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("checks AAL2 and the independent manage capability before unit/data access", async () => {
    mocks.hasAal2.mockResolvedValueOnce(false);
    expect(
      (await PATCH(request({ version: 1, name: "Novo" }), context())).status,
    ).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
    mocks.authorize.mockResolvedValue(null);
    expect(
      (await PATCH(request({ version: 1, name: "Novo" }), context())).status,
    ).toBe(403);
    expect(mocks.authorize).toHaveBeenCalledWith(routeClient, {
      permissionCode: "config.contact_channels.manage",
      scope: { type: "unit", unitId },
    });
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("scopes optimistic updates by id, unit, and version", async () => {
    const target = query({ data: { id: channelId, version: 2 }, error: null });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : target,
    );
    const response = await PATCH(
      request({ version: 1, name: "Telefone" }),
      context(channelId.toUpperCase(), unitId.toUpperCase()),
    );
    expect(response.status).toBe(200);
    expect(target.update).toHaveBeenCalledWith({ name: "Telefone" });
    expect(target.eq).toHaveBeenCalledWith("id", channelId);
    expect(target.eq).toHaveBeenCalledWith("unit_id", unitId);
    expect(target.eq).toHaveBeenCalledWith("version", 1);
    expect(await response.json()).toEqual({
      ok: true,
      id: channelId,
      version: 2,
    });
  });
  it("returns 409 and the current version when OCC is stale", async () => {
    const upd = query({ data: null, error: null }),
      current = query({ data: { id: channelId, version: 3 }, error: null }),
      queue = [upd, current];
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : queue.shift(),
    );
    const response = await PATCH(
      request({ version: 2, status: "inactive" }),
      context(),
    );
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      ok: false,
      conflict: true,
      currentVersion: 3,
    });
  });
  it("never reactivates an inactive item", async () => {
    const update = query({ data: null, error: null }),
      lookup = query({
        data: { id: channelId, status: "inactive", version: 1 },
        error: null,
      }),
      queue = [update, lookup];
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : queue.shift(),
    );
    const response = await PATCH(
      request({ version: 1, status: "active" }),
      context(),
    );
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({
      ok: false,
      code: "reactivation_not_supported",
    });
    expect(update.eq).toHaveBeenCalledWith("status", "active");
  });
  it("does not update a channel belonging to another unit", async () => {
    unitQuery = query({ data: null, error: null });
    const target = query({ data: { id: channelId, version: 2 }, error: null });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : target,
    );
    expect(
      (await PATCH(request({ version: 1, name: "Novo" }), context())).status,
    ).toBe(404);
    expect(target.update).not.toHaveBeenCalled();
  });
});
