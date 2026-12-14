import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { readMfaSession } from "../../../../../lib/auth/mfa";
import { createSupabaseRouteHandlerClient } from "../../../../../lib/supabase/server";

vi.mock("server-only", () => ({}));
vi.mock("../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: vi.fn(),
}));
vi.mock("../../../../../lib/auth/mfa", () => ({
  readMfaSession: vi.fn(),
}));

const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const POST =
  route?.POST ??
  (async (_request: NextRequest) => new Response(null, { status: 501 }));

const origin =
  "https://amigosolidariosofc-synthetic-dinheirodegraca013-specs-projects.vercel.app";
const factorId = "4c4add60-8bcb-4ebd-a423-b90487cc66d5";
const approvedUserId = "11111111-1111-4111-8111-111111111111";
const unenroll = vi.fn();
const user = {
  id: approvedUserId,
  factors: [{ id: factorId, factor_type: "totp", status: "unverified" }],
};

function request(payload: unknown, requestOrigin = origin) {
  return new NextRequest(`${origin}/api/auth/mfa/unenroll`, {
    method: "POST",
    headers: {
      origin: requestOrigin,
      host: new URL(origin).host,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_URL", new URL(origin).host);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", approvedUserId);
  vi.resetAllMocks();
  vi.mocked(readMfaSession).mockResolvedValue({
    user,
    sessionId: "synthetic-session",
  } as unknown as Awaited<ReturnType<typeof readMfaSession>>);
  unenroll.mockResolvedValue({ data: { id: factorId }, error: null });
  vi.mocked(createSupabaseRouteHandlerClient).mockReturnValue({
    auth: { mfa: { unenroll } },
  } as unknown as ReturnType<typeof createSupabaseRouteHandlerClient>);
});

afterEach(() => vi.unstubAllEnvs());

it("blocks cross-origin cancellation before creating an Auth client", async () => {
  const response = await POST(request({ factorId }, "https://other.example"));
  expect(response.status).toBe(403);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(createSupabaseRouteHandlerClient).not.toHaveBeenCalled();
});

it.each([
  { factorId: "../another-factor" },
  { factorId: "4c4add60-8bcb-4ebd-a423-b90487cc66d" },
  { factorId: 123 },
])("rejects an invalid factor identifier before Auth", async (payload) => {
  const response = await POST(request(payload));
  expect(response.status).toBe(400);
  expect(createSupabaseRouteHandlerClient).not.toHaveBeenCalled();
});

it("requires a JSON request body before creating an Auth client", async () => {
  const response = await POST(
    new NextRequest(`${origin}/api/auth/mfa/unenroll`, {
      method: "POST",
      headers: {
        origin,
        host: new URL(origin).host,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: `factorId=${factorId}`,
    }),
  );
  expect(response.status).toBe(400);
  expect(createSupabaseRouteHandlerClient).not.toHaveBeenCalled();
});

it("does not remove a factor when the session is missing", async () => {
  vi.mocked(readMfaSession).mockResolvedValueOnce(undefined);
  const response = await POST(request({ factorId }));
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({ ok: false });
  expect(unenroll).not.toHaveBeenCalled();
});

it("removes only the owned unverified TOTP factor", async () => {
  const response = await POST(request({ factorId }));
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(await response.json()).toEqual({ ok: true });
  expect(unenroll).toHaveBeenCalledExactlyOnceWith({ factorId });
});

it.each([
  {
    factor: { id: factorId, factor_type: "totp", status: "verified" },
    reason: "verified TOTP",
  },
  {
    factor: { id: factorId, factor_type: "phone", status: "unverified" },
    reason: "another factor type",
  },
])("refuses to remove $reason factors", async ({ factor }) => {
  vi.mocked(readMfaSession).mockResolvedValueOnce({
    user: { ...user, factors: [factor] },
    sessionId: "synthetic-session",
  } as unknown as Awaited<ReturnType<typeof readMfaSession>>);
  const response = await POST(request({ factorId }));
  expect(response.status).toBe(409);
  expect(await response.json()).toEqual({ ok: false });
  expect(unenroll).not.toHaveBeenCalled();
});

it("does not remove a factor absent from the authenticated user", async () => {
  vi.mocked(readMfaSession).mockResolvedValueOnce({
    user: { ...user, factors: [] },
    sessionId: "synthetic-session",
  } as unknown as Awaited<ReturnType<typeof readMfaSession>>);
  const response = await POST(request({ factorId }));
  expect(response.status).toBe(409);
  expect(unenroll).not.toHaveBeenCalled();
});

it("returns a generic unavailable response when provider removal fails", async () => {
  vi.mocked(createSupabaseRouteHandlerClient).mockImplementationOnce(
    (_request, response) => {
      response.cookies.set("sb-session", "rotated", { path: "/" });
      return {
        auth: { mfa: { unenroll } },
      } as unknown as ReturnType<typeof createSupabaseRouteHandlerClient>;
    },
  );
  unenroll.mockResolvedValueOnce({
    data: null,
    error: { message: "private provider details" },
  });
  const response = await POST(request({ factorId }));
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ ok: false });
  expect(response.headers.get("set-cookie")).toContain("sb-session=rotated");
});
