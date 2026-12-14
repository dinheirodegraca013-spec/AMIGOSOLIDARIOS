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
const POST = route?.POST ?? (async () => new Response(null, { status: 501 }));
const origin = "http://127.0.0.1:3000";
const userId = "27e22c10-9e4d-4af7-9861-417b72d291e0";
const sessionId = "synthetic-session";
const grantId = "721b7bbb-980f-4f01-b4ce-87ef9a7d35db";
const factorId = "4c4add60-8bcb-4ebd-a423-b90487cc66d5";
let authMethod: "recovery" | "password";
let claimSessionId: string;
let claimSub: string;
let challengeCalls: number;
let verifyCalls: number;

function request(payload: unknown, includeMarker = true) {
  const config = readRecoveryConfig();
  if (!config) throw new Error("missing recovery config");
  const response = new NextResponse();
  setRecoverySession(response, config, { userId, sessionId, grantId });
  const marker = response.headers
    .getSetCookie()
    .find((cookie) => cookie.startsWith(`${recoverySessionCookie}=`))
    ?.split(";", 1)[0];
  return new NextRequest(`${origin}/api/auth/recovery/mfa/challenge`, {
    method: "POST",
    headers: {
      Origin: origin,
      Host: "127.0.0.1:3000",
      "Content-Type": "application/json",
      ...(includeMarker && marker ? { Cookie: marker } : {}),
    },
    body: JSON.stringify(payload),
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
  vi.stubEnv(
    "SIGS_DEV_RECOVERY_SIGNING_KEY",
    Buffer.alloc(32, 7).toString("base64url"),
  );
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", "sigs-synthetic@example.org");
  authMethod = "recovery";
  claimSessionId = sessionId;
  claimSub = userId;
  challengeCalls = 0;
  verifyCalls = 0;
  create.mockImplementation(
    (_url, _key, { cookies }: { cookies: { setAll: SetAllCookies } }) => ({
      auth: {
        getUser: async () => ({
          data: {
            user: {
              id: userId,
              email: "sigs-synthetic@example.org",
              factors: [
                { id: factorId, factor_type: "totp", status: "verified" },
              ],
            },
          },
          error: null,
        }),
        getClaims: async (token?: string) => ({
          data: {
            claims: {
              sub: claimSub,
              session_id: claimSessionId,
              aal: token ? "aal2" : "aal1",
              amr: [{ method: authMethod }],
            },
          },
          error: null,
        }),
        mfa: {
          challenge: async () => {
            challengeCalls++;
            return {
              data: {
                id: "challenge",
                type: "totp",
                expires_at: Date.now() / 1000 + 60,
              },
              error: null,
            };
          },
          verify: async () => {
            verifyCalls++;
            await cookies.setAll(
              [{ name: "sb-session", value: "verified", options: {} }],
              {},
            );
            return {
              data: {
                user: { id: userId },
                refresh_token: "synthetic-refresh",
              },
              error: null,
            };
          },
        },
        refreshSession: async () => ({
          data: { session: { access_token: "synthetic-aal2" } }, // gitleaks:allow: deterministic access-token fixture for this unit test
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

it("requires the signed recovery session before creating an Auth client", async () => {
  const response = await POST(request({ factorId, code: "123456" }, false));
  expect(response.status).toBe(401);
  expect(create).not.toHaveBeenCalled();
});

it("does not accept an ordinary password session for the recovery challenge", async () => {
  authMethod = "password";
  const response = await POST(request({ factorId, code: "123456" }));
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({ ok: false });
});

it.each([
  {
    label: "different session",
    setClaim: () => (claimSessionId = "other-session"),
  },
  { label: "different user", setClaim: () => (claimSub = "another-user") },
])("rejects recovery claims for a $label before MFA", async ({ setClaim }) => {
  setClaim();
  const response = await POST(request({ factorId, code: "123456" }));
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({ ok: false });
  expect(challengeCalls).toBe(0);
  expect(verifyCalls).toBe(0);
});

it("accepts TOTP only for the marked recovery session and confirms AAL2", async () => {
  const response = await POST(request({ factorId, code: "123456" }));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
  expect(
    response.headers
      .getSetCookie()
      .some((cookie) => cookie.includes("sb-session=verified")),
  ).toBe(true);
});
