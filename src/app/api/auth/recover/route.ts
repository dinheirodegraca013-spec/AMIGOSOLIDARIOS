import { after, type NextRequest, NextResponse } from "next/server";
import {
  authResponse,
  isAllowedAuthPost,
  readAuthJson,
} from "../../../../lib/auth/http";
import {
  getRecoverySupabaseOrigin,
  isAuthEmail,
  readRecoveryConfig,
  setRecoveryIntent,
} from "../../../../lib/auth/recovery";
import { authCallbackPath } from "../../../../lib/auth/redirects";
import { createSupabaseRouteHandlerClient } from "../../../../lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!isAllowedAuthPost(request)) return authResponse(403, { ok: false });
  const parsed = await readAuthJson(request);
  if (!parsed.ok) return authResponse(parsed.status, { ok: false });
  const body = parsed.value;
  if (
    !body ||
    typeof body !== "object" ||
    !("email" in body) ||
    !isAuthEmail(body.email)
  ) {
    return authResponse(400, { ok: false });
  }
  const config = readRecoveryConfig();
  if (!config) return authResponse(202, { ok: true });

  const email = body.email.toLowerCase();
  const allowedSupabaseOrigin = getRecoverySupabaseOrigin();
  const response = new NextResponse();
  try {
    const client = createSupabaseRouteHandlerClient(request, response, {
      fetch: async (input, init) => {
        const url = new URL(input instanceof Request ? input.url : input);
        // Keep PKCE writes identical for all addresses and provider outcomes.
        // Only the exact approved operation may leave this process.
        if (
          email === config.recipient &&
          url.origin === allowedSupabaseOrigin &&
          url.pathname === "/auth/v1/recover" &&
          init?.method === "POST"
        ) {
          after(async () => {
            try {
              const result = await fetch(url, {
                ...init,
                redirect: "error",
                signal: AbortSignal.timeout(10_000),
              });
              await result.body?.cancel();
            } catch {
              // Do not log the request, recipient, or provider response.
            }
          });
        }
        return Response.json({});
      },
    });
    await client.auth.resetPasswordForEmail(email, {
      redirectTo: new URL(authCallbackPath, config.origin).href,
    });
    setRecoveryIntent(response, config, email);
    return authResponse(202, { ok: true }, response);
  } catch {
    return authResponse(202, { ok: true });
  }
}
