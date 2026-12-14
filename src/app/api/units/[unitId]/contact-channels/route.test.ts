import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  createClient: vi.fn(),
  from: vi.fn(),
  allowRead: vi.fn(),
  allowedPost: vi.fn(),
  allowedTransport: vi.fn(),
  hasAal2: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("node:crypto", () => ({
  randomUUID: () => "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
}));
vi.mock("../../../../../lib/auth/http", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../../../lib/auth/http")>();
  return {
    ...actual,
    isAllowedAuthSameOriginRead: mocks.allowRead,
    isAllowedAuthPost: mocks.allowedPost,
    isAllowedAuthPostTransport: mocks.allowedTransport,
  };
});
vi.mock("../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.hasAal2,
}));
vi.mock("../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.createClient,
}));

const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const GET = route?.GET ?? (async () => new Response(null, { status: 501 }));
const POST = route?.POST ?? (async () => new Response(null, { status: 501 }));
const origin = "http://127.0.0.1:3000";
const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const channelId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const userId = "11111111-1111-4111-8111-111111111111";
const routeClient = { from: mocks.from };

function query(result: unknown) {
  const q: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const key of ["select", "eq", "order", "insert"])
    q[key] = vi.fn(() => q);
  q.maybeSingle = vi.fn().mockResolvedValue(result);
  // biome-ignore lint/suspicious/noThenProperty: Supabase query builders are thenable.
  q.then = vi.fn((resolve: (value: unknown) => unknown) =>
    Promise.resolve(result).then(resolve),
  );
  return q;
}
let unitQuery: ReturnType<typeof query>;
let dataQuery: ReturnType<typeof query>;
function request(method: "GET" | "POST", body?: unknown) {
  return new NextRequest(`${origin}/api/units/${unitId}/contact-channels`, {
    method,
    headers: {
      Host: "127.0.0.1:3000",
      ...(method === "GET"
        ? { Origin: origin, "Sec-Fetch-Site": "same-origin" }
        : { Origin: origin, "Content-Type": "application/json" }),
    },
    ...(method === "POST" ? { body: JSON.stringify(body) } : {}),
  });
}
const context = (id = unitId) => ({ params: Promise.resolve({ unitId: id }) });

beforeEach(() => {
  mocks.allowRead.mockReset().mockReturnValue(true);
  mocks.allowedPost.mockReset().mockReturnValue(true);
  mocks.allowedTransport.mockReset().mockReturnValue(true);
  mocks.hasAal2.mockReset().mockResolvedValue(true);
  mocks.authorize
    .mockReset()
    .mockResolvedValue({ serverResolved: true, subjectId: userId });
  unitQuery = query({ data: { id: unitId }, error: null });
  dataQuery = query({
    data: [{ id: channelId, name: "Telefone", status: "active", version: 1 }],
    error: null,
  });
  mocks.from
    .mockReset()
    .mockImplementation((table: string) =>
      table === "units" ? unitQuery : dataQuery,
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

describe("GET contact channels", () => {
  it("requires same origin and AAL2 before catalog access", async () => {
    mocks.allowRead.mockReturnValueOnce(false);
    expect((await GET(request("GET"), context())).status).toBe(403);
    mocks.allowRead.mockReturnValue(true);
    mocks.hasAal2.mockResolvedValueOnce(false);
    expect((await GET(request("GET"), context())).status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("uses independent read/manage capabilities and limits readers to active entries", async () => {
    mocks.authorize
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId })
      .mockResolvedValueOnce(null);
    const response = await GET(request("GET"), context());
    expect(response.status).toBe(200);
    expect(mocks.authorize).toHaveBeenNthCalledWith(1, routeClient, {
      permissionCode: "config.contact_channels.read_active",
      scope: { type: "unit", unitId },
    });
    expect(mocks.authorize).toHaveBeenNthCalledWith(2, routeClient, {
      permissionCode: "config.contact_channels.manage",
      scope: { type: "unit", unitId },
    });
    expect(dataQuery.eq).toHaveBeenCalledWith("status", "active");
    expect(await response.json()).toMatchObject({
      ok: true,
      canRead: true,
      canManage: false,
      items: [{ status: "active" }],
    });
  });
  it("denies if neither capability is present and avoids data access", async () => {
    mocks.authorize.mockResolvedValue(null);
    expect((await GET(request("GET"), context())).status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("allows management capability independently of read capability", async () => {
    mocks.authorize
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ serverResolved: true, subjectId: userId });
    const response = await GET(request("GET"), context());
    expect(response.status).toBe(200);
    expect(dataQuery.eq).not.toHaveBeenCalledWith("status", "active");
    expect(await response.json()).toMatchObject({
      ok: true,
      canRead: false,
      canManage: true,
      items: [{ status: "active" }],
    });
  });
  it("denies inactive units before reading channels", async () => {
    unitQuery = query({ data: null, error: null });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : dataQuery,
    );
    expect((await GET(request("GET"), context())).status).toBe(404);
    expect(dataQuery.order).not.toHaveBeenCalled();
  });
});

describe("POST contact channels", () => {
  it("requires AAL2, manage capability, and an active unit", async () => {
    dataQuery = query({ data: { id: channelId, version: 1 }, error: null });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : dataQuery,
    );
    const response = await POST(
      request("POST", { name: "Telefone", status: "active" }),
      context(),
    );
    expect(response.status).toBe(201);
    expect(mocks.authorize).toHaveBeenCalledWith(routeClient, {
      permissionCode: "config.contact_channels.manage",
      scope: { type: "unit", unitId },
    });
    expect(dataQuery.insert).toHaveBeenCalledWith({
      id: channelId,
      unit_id: unitId,
      name: "Telefone",
      status: "active",
    });
    expect(await response.json()).toEqual({
      ok: true,
      id: channelId,
      version: 1,
    });
  });
  it("rejects extra fields, missing explicit status, and invalid names", async () => {
    for (const body of [
      { name: "Telefone" },
      { name: "Telefone", status: "active", unitId },
      { name: " ", status: "active" },
    ])
      expect((await POST(request("POST", body), context())).status).toBe(400);
    expect(mocks.authorize).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("rejects unsafe origin and inactive unit before inserting", async () => {
    mocks.allowedPost.mockReturnValueOnce(false);
    expect(
      (
        await POST(
          request("POST", { name: "Telefone", status: "active" }),
          context(),
        )
      ).status,
    ).toBe(403);
    expect(mocks.createClient).not.toHaveBeenCalled();
    unitQuery = query({ data: null, error: null });
    mocks.from.mockImplementation((table: string) =>
      table === "units" ? unitQuery : dataQuery,
    );
    expect(
      (
        await POST(
          request("POST", { name: "Telefone", status: "active" }),
          context(),
        )
      ).status,
    ).toBe(404);
    expect(dataQuery.insert).not.toHaveBeenCalled();
  });
  it("fails closed when AAL2 or manage permission is absent", async () => {
    mocks.hasAal2.mockResolvedValueOnce(false);
    expect(
      (
        await POST(
          request("POST", { name: "Telefone", status: "active" }),
          context(),
        )
      ).status,
    ).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
    mocks.authorize.mockResolvedValue(null);
    expect(
      (
        await POST(
          request("POST", { name: "Telefone", status: "active" }),
          context(),
        )
      ).status,
    ).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
  });
});
