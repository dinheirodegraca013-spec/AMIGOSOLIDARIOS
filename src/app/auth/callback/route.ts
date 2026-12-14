import { connection, type NextRequest, NextResponse } from "next/server";
import {
  applyPrivateAuthCache,
  hasAuthRequestOrigin,
} from "../../../lib/auth/http";
import {
  hasRecoveryIntent,
  readRecoveryConfig,
  readRecoveryIdentity,
  recoveryIntentCookie,
  setRecoverySession,
} from "../../../lib/auth/recovery";
import {
  parseRecoveryCallback,
  updatePasswordPath,
} from "../../../lib/auth/redirects";
import { isApprovedSyntheticUser } from "../../../lib/auth/synthetic-user";
import { createSupabaseRouteHandlerClient } from "../../../lib/supabase/server";

function recoveryRedirect(path: "/" | typeof updatePasswordPath) {
  return new NextResponse(null, {
    status: 303,
    headers: {
      Location: path,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}

export async function GET(request: NextRequest) {
  await connection();
  const config = readRecoveryConfig();
  if (!config || !hasAuthRequestOrigin(request, config.origin))
    return recoveryRedirect("/");
  const callback = parseRecoveryCallback(request.nextUrl.searchParams);
  if (
    !callback ||
    !hasRecoveryIntent(request.cookies.get(recoveryIntentCookie)?.value, config)
  ) {
    return recoveryRedirect("/");
  }

  const response = recoveryRedirect(updatePasswordPath);
  try {
    const client = createSupabaseRouteHandlerClient(request, response);
    const result =
      callback.kind === "pkce"
        ? await client.auth.exchangeCodeForSession(
            callback.code,
            callback.flowId ? { flowId: callback.flowId } : undefined,
          )
        : await client.auth.verifyOtp({
            token_hash: callback.tokenHash,
            type: "recovery",
          });

    if (
      result.error ||
      !result.data.session ||
      !isApprovedSyntheticUser(result.data.user?.id) ||
      result.data.user?.email?.toLowerCase() !== config.recipient ||
      (callback.kind === "pkce" &&
        (!("redirectType" in result.data) ||
          result.data.redirectType !== "recovery"))
    )
      return recoveryRedirect("/");

    const verified = await client.auth.getClaims(
      result.data.session.access_token,
    );
    const identity = readRecoveryIdentity(verified.data?.claims);
    if (verified.error || !identity || identity.userId !== result.data.user.id)
      return recoveryRedirect("/");

    const grant = await client.rpc("sigs_recovery_issue");
    if (
      grant.error ||
      typeof grant.data !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        grant.data,
      )
    )
      return recoveryRedirect("/");
    setRecoverySession(response, config, { ...identity, grantId: grant.data });
    applyPrivateAuthCache(response);
    return response;
  } catch {
    return recoveryRedirect("/");
  }
}
