import { redirect } from "next/navigation";
import { connection } from "next/server";
import { readMfaSession } from "../../lib/auth/mfa";
import { getAuthRedirectOrigin } from "../../lib/auth/redirects";
import { getCspDeploymentTarget } from "../../lib/security/csp";
import { createSupabaseServerComponentClient } from "../../lib/supabase/server";
import MfaForm from "./mfa-form";

export const instant = false;

export default async function MfaPage() {
  await connection();
  let authenticated = false;
  try {
    getAuthRedirectOrigin(
      getCspDeploymentTarget(process.env.NODE_ENV, process.env.VERCEL_ENV),
      process.env,
    );
    const client = await createSupabaseServerComponentClient();
    authenticated = Boolean(await readMfaSession(client.auth));
  } catch {
    // Auth/configuration failures must not render an MFA action.
  }
  if (!authenticated) redirect("/");
  return <MfaForm />;
}
