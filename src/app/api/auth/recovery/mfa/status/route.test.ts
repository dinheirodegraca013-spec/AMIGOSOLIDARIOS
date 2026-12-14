import type { SetAllCookies } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  readRecoveryConfig,
  recoverySessionCookie,
  setRecoverySession,
} from "../../../../../../lib/auth/recovery";

const { create } = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@supabase/ssr", () => ({ createServerClient: create }));

const route = Object.values(
  import.meta.glob("./route.ts", { eager: true }),
)[0] as typeof import("./route") | undefined;
const GET = route?.GET ?? (async () => new Response(null, { status: 501 }));
const origin = "http://127.0.0.1:3000";
const userId = "27e22c10-9e4d-4af7-9861-417b72d291e0";
const sessionId = "synthetic-session";
const grantId = "721b7bbb-980f-4f01-b4ce-87ef9a7d35db";
const factorId = "4c4add60-8bcb-4ebd-a423-b90487cc66d5";
let claimsSessionId: string;

function request({
  includeMarker = true,
  includeOrigin = true,
  originHeader = origin,
} = {}) {
  const config = readRecoveryConfig();
  if (!config) throw new Error("missing recovery config");
  const response = new NextResponse();
  setRecoverySession(response, config, { userId, sessionId, grantId });
  const marker = response.headers
    .getSetCookie()
    .find((cookie) => cookie.startsWith(`${recoverySessionCookie}=`))
    ?.split(";", 1)[0];
  return new NextRequest(`${origin}/api/auth/recovery/mfa/status`, {
    headers: {
      ...(includeOrigin ? { Origin: originHeader } : {}),
      Host: "127.0.0.1:3000",
      ...(includeMarker && marker ? { Cookie: marker } : {}),
    },
  });
}

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:25432");
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "sb_publishable_abcdefghijklmnopqrstuv_12345678",
  );
  vi.stubEnv("SIGS_DEV_RECOVERY_EMAIL_APPROVED", "true");
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", userId);
  vi.stubEnv("SIGS_DEV_RECOVERY_TEST_EMAIL", "sigs-synthetic@example.org");
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", "sigs-synthetic@example.org");
  vi.stubEnv(
    "SIGS_DEV_RECOVERY_SIGNING_KEY",
    Buffer.alloc(32, 7).toString("base64url"),
  );
  claimsSessionId = sessionId;
  create.mockImplementation(
    (_url, _key, _options: { cookies: { setAll: SetAllCookies } }) => ({
      auth: {
        getUser: async () => ({
          data: {
            user: {
              id: userId,
              email: "sigs-synthetic@example.org",
              factors: [
                {
                  id: factorId,
                  factor_type: "totp",
                  status: "verified",
                  friendly_name: "Celular",
                },
              ],
            },
          },
          error: null,
        }),
        getClaims: async () => ({
          data: {
            claims: { sub: userId, session_id: claimsSessionId, aal: "aal1" },
          },
          error: null,
        }),
      },
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it("returns only verified MFA factor choices for the signed recovery identity", async () => {
  const response = await GET(request({ includeOrigin: false }));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    ok: true,
    mfaFactors: [{ id: factorId, label: "Celular" }],
  });
});

it("rejects a recovery session whose Auth session does not match its marker", async () => {
  claimsSessionId = "different-session";
  const response = await GET(request());
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({ ok: false });
});

it("does not reveal factor status without the recovery cookie", async () => {
  const response = await GET(request({ includeMarker: false }));
  expect(response.status).toBe(401);
  expect(create).not.toHaveBeenCalled();
});

it("rejects cross-origin GET requests even though status is read-only", async () => {
  const response = await GET(
    request({ originHeader: "https://other.example" }),
  );
  expect(response.status).toBe(403);
  expect(create).not.toHaveBeenCalled();
});
