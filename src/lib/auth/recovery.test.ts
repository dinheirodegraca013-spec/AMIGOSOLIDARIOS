import { NextResponse } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  readRecoveryConfig,
  readRecoverySession,
  recoverySessionCookie,
  setRecoverySession,
} from "./recovery";

vi.mock("server-only", () => ({}));

const userId = "27e22c10-9e4d-4af7-9861-417b72d291e0";
const sessionId = "synthetic-session";
const grantId = "721b7bbb-980f-4f01-b4ce-87ef9a7d35db";

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_URL",
    "https://ephujmowttoqckmlizpm.supabase.co",
  );
  vi.stubEnv(
    "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
    "ephujmowttoqckmlizpm.supabase.co",
  );
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "sb_publishable_abcdefghijklmnopqrstuv_12345678",
  );
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", userId);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", "sigs-synthetic@example.org");
  vi.stubEnv("SIGS_DEV_RECOVERY_TEST_EMAIL", "sigs-synthetic@example.org");
  vi.stubEnv("SIGS_DEV_RECOVERY_EMAIL_APPROVED", "true");
  vi.stubEnv(
    "SIGS_DEV_RECOVERY_SIGNING_KEY",
    Buffer.alloc(32, 7).toString("base64url"),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
});

it.each([
  { userId: "invalid/subject", sessionId },
  { userId, sessionId: "invalid/session" },
])(
  "rejects a signed recovery cookie with an invalid identity shape",
  (identity) => {
    const config = readRecoveryConfig();
    if (!config) throw new Error("missing recovery config");
    const response = new NextResponse();
    setRecoverySession(response, config, { ...identity, grantId });
    const cookie = response.cookies.get(recoverySessionCookie)?.value;

    expect(readRecoverySession(cookie, config)).toBeUndefined();
  },
);

it("accepts a signed recovery cookie with the expected identity shape", () => {
  const config = readRecoveryConfig();
  if (!config) throw new Error("missing recovery config");
  const response = new NextResponse();
  setRecoverySession(response, config, { userId, sessionId, grantId });
  const cookie = response.cookies.get(recoverySessionCookie)?.value;

  expect(readRecoverySession(cookie, config)).toEqual({
    userId,
    sessionId,
    grantId,
  });
});
