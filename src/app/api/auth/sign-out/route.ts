import { type NextRequest, NextResponse } from "next/server";
import { authResponse, isAllowedAuthPost } from "../../../../lib/auth/http";
import { createSupabaseRouteHandlerClient } from "../../../../lib/supabase/server";

function hasLocalSessionCookieRemoval(response: NextResponse) {
  return response.cookies
    .getAll()
    .some(
      (cookie) =>
        cookie.name.startsWith("sb-") &&
        cookie.name.includes("-auth-token") &&
        cookie.value === "" &&
        cookie.maxAge === 0,
    );
}

export async function POST(request: NextRequest) {
  if (!isAllowedAuthPost(request)) return authResponse(403, { ok: false });
  const response = new NextResponse();
  try {
    const client = createSupabaseRouteHandlerClient(request, response);
    const { error } = await client.auth.signOut({ scope: "local" });
    const localSignedOut = !error || hasLocalSessionCookieRemoval(response);
    return authResponse(
      error ? 503 : 200,
      { ok: !error, localSignedOut },
      response,
    );
  } catch {
    return authResponse(
      503,
      { ok: false, localSignedOut: hasLocalSessionCookieRemoval(response) },
      response,
    );
  }
}
