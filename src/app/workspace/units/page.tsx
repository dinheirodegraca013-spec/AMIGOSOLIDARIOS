import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthRedirectOrigin } from "../../../lib/auth/redirects";
import { isApprovedSyntheticUser } from "../../../lib/auth/synthetic-user";
import { getCspDeploymentTarget } from "../../../lib/security/csp";
import { createSupabaseServerComponentClient } from "../../../lib/supabase/server";
import { UnitsList } from "./units-list";

export const instant = false;

export default async function UnitsPage() {
  await connection();
  let sessionExpired = false;
  let allowed = false;
  let requiresMfa = false;

  try {
    getAuthRedirectOrigin(
      getCspDeploymentTarget(process.env.NODE_ENV, process.env.VERCEL_ENV),
      process.env,
    );
    const client = await createSupabaseServerComponentClient();
    const { data, error } = await client.auth.getUser();
    sessionExpired = error?.code === "session_not_found";
    if (!error && isApprovedSyntheticUser(data.user?.id)) {
      const assurance = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      const currentLevel = assurance.data?.currentLevel;
      const nextLevel = assurance.data?.nextLevel;
      if (
        !assurance.error &&
        (currentLevel === "aal1" || currentLevel === "aal2") &&
        (nextLevel === "aal1" || nextLevel === "aal2")
      ) {
        allowed = currentLevel === "aal2" && nextLevel === "aal2";
        requiresMfa = !allowed;
      }
    }
  } catch {
    allowed = false;
  }

  if (allowed) return <UnitsList />;
  if (requiresMfa) redirect("/mfa");
  redirect(sessionExpired ? "/?session=expired" : "/");
}
