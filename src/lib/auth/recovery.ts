import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextResponse } from "next/server";
import { getCspDeploymentTarget } from "../security/csp";
import { readSupabasePublicConfig } from "../supabase/config";
import { getAuthRedirectOrigin } from "./redirects";
import { getApprovedSyntheticUserEmail } from "./synthetic-user";

export const recoveryIntentCookie = "sigs-recovery-intent";
export const recoverySessionCookie = "sigs-recovery-session";
export const recoverySupabaseOrigin =
  "https://ephujmowttoqckmlizpm.supabase.co";
const intentSeconds = 15 * 60;
const sessionSeconds = 10 * 60;
const sessionIdentifier = /^[\w-]{1,128}$/;

export function getRecoverySupabaseOrigin() {
  const target = getCspDeploymentTarget(
    process.env.NODE_ENV,
    process.env.VERCEL_ENV,
  );
  if (target !== "development" && target !== "preview") return undefined;

  try {
    const { url } = readSupabasePublicConfig(process.env, target);
    if (url === recoverySupabaseOrigin) return url;

    const parsed = new URL(url);
    if (
      target === "development" &&
      parsed.protocol === "http:" &&
      parsed.hostname === "127.0.0.1" &&
      Number(parsed.port) >= 20_000 &&
      Number(parsed.port) <= 32_767
    )
      return parsed.origin;
  } catch {
    return undefined;
  }
  return undefined;
}

export function isAuthEmail(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  );
}

export function readRecoveryConfig() {
  const recipient = process.env.SIGS_DEV_RECOVERY_TEST_EMAIL;
  const approvedEmail = getApprovedSyntheticUserEmail();
  const signingKey = process.env.SIGS_DEV_RECOVERY_SIGNING_KEY;
  if (
    !approvedEmail ||
    process.env.SIGS_DEV_RECOVERY_EMAIL_APPROVED !== "true" ||
    !isAuthEmail(recipient) ||
    recipient.toLowerCase() !== approvedEmail ||
    !signingKey ||
    !/^[\w-]{43}$/.test(signingKey)
  )
    return undefined;

  const decodedKey = Buffer.from(signingKey, "base64url");
  if (
    decodedKey.length !== 32 ||
    decodedKey.toString("base64url") !== signingKey
  )
    return undefined;
  try {
    const target = getCspDeploymentTarget(
      process.env.NODE_ENV,
      process.env.VERCEL_ENV,
    );
    const origin = getAuthRedirectOrigin(target, process.env);
    return {
      origin,
      recipient: recipient.toLowerCase(),
      signingKey: decodedKey,
    };
  } catch {
    return undefined;
  }
}

type RecoveryConfig = NonNullable<ReturnType<typeof readRecoveryConfig>>;
type RecoveryIdentity = { userId: string; sessionId: string };
type RecoverySession = RecoveryIdentity & { grantId: string };

function signature(key: Buffer, purpose: string, payload: string) {
  return createHmac("sha256", key)
    .update(purpose)
    .update(":")
    .update(payload)
    .digest("base64url");
}

function matchesSignature(value: string, expected: string) {
  const received = Buffer.from(value);
  const calculated = Buffer.from(expected);
  return (
    received.length === calculated.length &&
    timingSafeEqual(received, calculated)
  );
}

function secondsNow() {
  return Math.floor(Date.now() / 1000);
}

function isCurrent(expiry: string) {
  return /^\d{1,12}$/.test(expiry) && Number(expiry) > secondsNow();
}

function writeCookie(
  response: NextResponse,
  config: RecoveryConfig,
  name: string,
  value: string,
  maxAge: number,
) {
  response.cookies.set(name, value, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: config.origin.startsWith("https://"),
    maxAge,
  });
}

export function setRecoveryIntent(
  response: NextResponse,
  config: RecoveryConfig,
  email: string,
) {
  const expiry = String(secondsNow() + intentSeconds);
  const mac = signature(
    config.signingKey,
    "intent",
    `${expiry}:${email.toLowerCase()}`,
  );
  writeCookie(
    response,
    config,
    recoveryIntentCookie,
    `${expiry}.${mac}`,
    intentSeconds,
  );
}

export function hasRecoveryIntent(
  value: string | undefined,
  config: RecoveryConfig,
) {
  const [expiry, mac, extra] = (value ?? "").split(".");
  return Boolean(
    expiry &&
      mac &&
      extra === undefined &&
      isCurrent(expiry) &&
      matchesSignature(
        mac,
        signature(config.signingKey, "intent", `${expiry}:${config.recipient}`),
      ),
  );
}

export function readRecoveryIdentity(
  claims: { sub?: unknown; session_id?: unknown } | null | undefined,
): RecoveryIdentity | undefined {
  if (
    typeof claims?.sub === "string" &&
    sessionIdentifier.test(claims.sub) &&
    typeof claims.session_id === "string" &&
    sessionIdentifier.test(claims.session_id)
  ) {
    return { userId: claims.sub, sessionId: claims.session_id };
  }
}

export function setRecoverySession(
  response: NextResponse,
  config: RecoveryConfig,
  session: RecoverySession,
) {
  const payload = [
    secondsNow() + sessionSeconds,
    session.userId,
    session.sessionId,
    session.grantId,
  ].join(".");
  const mac = signature(config.signingKey, "session", payload);
  writeCookie(
    response,
    config,
    recoverySessionCookie,
    `${payload}.${mac}`,
    sessionSeconds,
  );
  writeCookie(response, config, recoveryIntentCookie, "", 0);
}

export function readRecoverySession(
  value: string | undefined,
  config: RecoveryConfig,
): RecoverySession | undefined {
  const [expiry, userId, sessionId, grantId, mac, extra] = (value ?? "").split(
    ".",
  );
  if (
    expiry &&
    userId &&
    sessionIdentifier.test(userId) &&
    sessionId &&
    sessionIdentifier.test(sessionId) &&
    grantId &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      grantId,
    ) &&
    mac &&
    extra === undefined &&
    isCurrent(expiry) &&
    matchesSignature(
      mac,
      signature(
        config.signingKey,
        "session",
        [expiry, userId, sessionId, grantId].join("."),
      ),
    )
  )
    return { userId, sessionId, grantId };
}

export function clearRecoverySession(
  response: NextResponse,
  config: RecoveryConfig,
) {
  writeCookie(response, config, recoverySessionCookie, "", 0);
}
