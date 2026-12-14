import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  allowedPost: vi.fn(),
  allowedTransport: vi.fn(),
  hasAal2: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("../../../../../../../../lib/auth/http", async (original) => {
  const actual =
    await original<typeof import("../../../../../../../../lib/auth/http")>();
  return {
    ...actual,
    isAllowedAuthPost: mocks.allowedPost,
    isAllowedAuthPostTransport: mocks.allowedTransport,
  };
});
vi.mock("../../../../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.hasAal2,
}));
vi.mock("../../../../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));
const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const PATCH = route?.PATCH ?? (async () => new Response(null, { status: 501 }));
const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const serviceId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const associationId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const client = { from: mocks.from };
function query(result: unknown) {
  const q: Record<string, unknown> = {};
  for (const method of ["select", "eq", "is", "update"])
    q[method] = vi.fn(() => q);
  q.maybeSingle = vi.fn().mockResolvedValue(result);
  // biome-ignore lint/suspicious/noThenProperty: Supabase builders are thenable.
  q.then = (resolve: (value: unknown) => unknown) =>
    Promise.resolve(result).then(resolve);
  return q;
}
function request(body: unknown) {
  return new NextRequest(
    `${origin}/api/units/${unitId}/services/${serviceId}/departments/${associationId}`,
    {
      method: "PATCH",
      headers: {
        Host: "127.0.0.1:3000",
        Origin: origin,
        "Sec-Fetch-Site": "same-origin",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}
const context = {
  params: Promise.resolve({ unitId, serviceId, associationId }),
};

beforeEach(() => {
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.hasAal2.mockReset().mockResolvedValue(true);
  mocks.authorize
    .mockReset()
    .mockResolvedValue({ subjectId: "11111111-1111-4111-8111-111111111111" });
  mocks.createClient.mockReset().mockReturnValue(client);
  mocks.from
    .mockReset()
    .mockImplementation((table: string) =>
      table === "units"
        ? query({ data: { id: unitId }, error: null })
        : table === "services"
          ? query({ data: { id: serviceId }, error: null })
          : query({ data: null, error: null }),
    );
});

describe("PATCH service department association", () => {
  it("rejects non-end, stale-shape, and invalid-version payloads before auth", async () => {
    for (const body of [
      { action: "delete", version: 1 },
      { action: "end" },
      { action: "end", version: 1, departmentId: associationId },
      { action: "end", version: 1.2 },
    ]) {
      expect((await PATCH(request(body), context)).status).toBe(400);
    }
    expect(mocks.authorize).not.toHaveBeenCalled();
  });

  it("returns conflict for an outdated association version", async () => {
    let associationRead = 0;
    mocks.from.mockImplementation((table: string) =>
      table === "units"
        ? query({ data: { id: unitId }, error: null })
        : table === "services"
          ? query({ data: { id: serviceId }, error: null })
          : query({
              data:
                associationRead++ === 0
                  ? null
                  : { id: associationId, version: 2 },
              error: null,
            }),
    );
    const response = await PATCH(
      request({ action: "end", version: 1 }),
      context,
    );
    expect(response.status).toBe(409);
    expect(mocks.authorize).toHaveBeenCalledWith(client, {
      permissionCode: "config.services.departments.manage",
      scope: { type: "unit", unitId },
    });
  });
});
