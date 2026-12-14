import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthRedirectOrigin } from "../../../lib/auth/redirects";
import { isApprovedSyntheticUser } from "../../../lib/auth/synthetic-user";
import { getCspDeploymentTarget } from "../../../lib/security/csp";
import { createSupabaseServerComponentClient } from "../../../lib/supabase/server";
import { LogoutButton } from "../logout-button";
import { BeneficiariesClient } from "./beneficiaries-client";

export const instant = false;

export default async function BeneficiariesPage() {
  await connection();
  let access: "denied" | "allowed" | "challenge" = "denied";
  let sessionExpired = false;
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
        access =
          currentLevel === "aal2" && nextLevel === "aal2"
            ? "allowed"
            : currentLevel === "aal1"
              ? "challenge"
              : "denied";
      }
    }
  } catch {
    access = "denied";
  }

  if (access === "challenge") redirect("/mfa");
  if (access !== "allowed")
    redirect(sessionExpired ? "/?session=expired" : "/");

  return (
    <>
      <BeneficiariesClient />
      <div className="mx-auto max-w-5xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="border-t border-slate-200 pt-6">
          <LogoutButton />
        </div>
      </div>
    </>
  );
}
