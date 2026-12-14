import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createSupabaseRouteHandlerClient } from "../../../../../lib/supabase/server";

vi.mock("server-only", () => ({}));
vi.mock("../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: vi.fn(),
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
const getUser = vi.fn();
const enroll = vi.fn();

function request(requestOrigin = origin) {
  return new NextRequest(`${origin}/api/auth/mfa/enroll`, {
    method: "POST",
    headers: { origin: requestOrigin, host: new URL(origin).host },
  });
}

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_URL", new URL(origin).host);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", approvedUserId);
  vi.resetAllMocks();
  vi.mocked(createSupabaseRouteHandlerClient).mockReturnValue({
    auth: {
      getUser,
      getClaims: async () => ({
        data: {
          claims: {
            sub: approvedUserId,
            session_id: "test-session",
            amr: [{ method: "password", timestamp: 1 }],
          },
        },
        error: null,
      }),
      mfa: { enroll },
    },
  } as unknown as ReturnType<typeof createSupabaseRouteHandlerClient>);
});
afterEach(() => vi.unstubAllEnvs());

it("blocks cross-origin enrollment before reading any account", async () => {
  const response = await POST(request("https://other.example"));
  expect(response.status).toBe(403);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(createSupabaseRouteHandlerClient).not.toHaveBeenCalled();
});

it("returns no enrollment material when the session is missing", async () => {
  getUser.mockResolvedValue({ data: { user: null }, error: null });
  const response = await POST(request());
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({ ok: false });
  expect(enroll).not.toHaveBeenCalled();
});

it("returns only display material with a private no-store cache policy", async () => {
  getUser.mockResolvedValue({
    data: { user: { id: approvedUserId } },
    error: null,
  });
  enroll.mockResolvedValue({
    data: {
      id: factorId,
      type: "totp",
      totp: {
        qr_code: "data:image/svg+xml;utf-8,<svg/>",
        secret: "SYNTHETIC",
        uri: "otpauth://totp/test",
      },
    },
    error: null,
  });
  const response = await POST(request());
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(await response.json()).toEqual({
    ok: true,
    factorId,
    qrCode: "data:image/svg+xml;utf-8,<svg/>",
    secret: "SYNTHETIC",
  });
});

it("replies with the existing factor ID without returning its secret", async () => {
  getUser.mockResolvedValue({
    data: {
      user: {
        id: approvedUserId,
        factors: [{ id: factorId, status: "verified", factor_type: "totp" }],
      },
    },
    error: null,
  });
  const response = await POST(request());
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true, factorId });
  expect(enroll).not.toHaveBeenCalled();
});

it("allows loopback HTTP only in local development", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  getUser.mockResolvedValue({
    data: { user: { id: approvedUserId } },
    error: null,
  });
  enroll.mockResolvedValue({
    data: {
      id: factorId,
      type: "totp",
      totp: { qr_code: "data:image/svg+xml;utf-8,<svg/>", secret: "SYNTHETIC" },
    },
    error: null,
  });
  const response = await POST(
    new NextRequest("http://127.0.0.1:3000/api/auth/mfa/enroll", {
      method: "POST",
      headers: { origin: "http://127.0.0.1:3000", host: "127.0.0.1:3000" },
    }),
  );
  expect(response.status).toBe(200);
  expect(createSupabaseRouteHandlerClient).toHaveBeenCalledOnce();
});

it("rejects cleartext before calling Auth outside local loopback", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  const response = await POST(
    new NextRequest("http://192.0.2.5:3000/api/auth/mfa/enroll", {
      method: "POST",
      headers: { origin: "http://192.0.2.5:3000", host: "192.0.2.5:3000" },
    }),
  );
  expect(response.status).toBe(403);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(createSupabaseRouteHandlerClient).not.toHaveBeenCalled();
});

it.each(["preview", "production"] as const)(
  "rejects loopback HTTP when Vercel target is %s",
  async (target) => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", target);
    const response = await POST(
      new NextRequest("http://127.0.0.1:3000/api/auth/mfa/enroll", {
        method: "POST",
        headers: {
          origin: "http://127.0.0.1:3000",
          host: "127.0.0.1:3000",
        },
      }),
    );
    expect(response.status).toBe(403);
    expect(createSupabaseRouteHandlerClient).not.toHaveBeenCalled();
  },
);
