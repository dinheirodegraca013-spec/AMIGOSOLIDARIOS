import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthRedirectOrigin } from "../../../../../lib/auth/redirects";
import { isApprovedSyntheticUser } from "../../../../../lib/auth/synthetic-user";
import { getCspDeploymentTarget } from "../../../../../lib/security/csp";
import { createSupabaseServerComponentClient } from "../../../../../lib/supabase/server";
import { isValidUnitId, isValidUuid } from "./contract";
import { RequestsCandidate } from "./requests-candidate";

export const instant = false;

export default async function UnitRequestsPage({
  params,
  searchParams,
}: {
  params: Promise<{ unitId: string }>;
  searchParams: Promise<{ beneficiaryId?: string | string[] }>;
}) {
  await connection();
  const [{ unitId }, query] = await Promise.all([params, searchParams]);
  if (!isValidUnitId(unitId)) redirect("/workspace/units");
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
  if (!allowed)
    redirect(requiresMfa ? "/mfa" : sessionExpired ? "/?session=expired" : "/");
  const rawBeneficiaryId = query.beneficiaryId;
  const initialBeneficiaryId =
    typeof rawBeneficiaryId === "string" && isValidUuid(rawBeneficiaryId)
      ? rawBeneficiaryId.toLowerCase()
      : undefined;
  const invalidBeneficiaryLink =
    rawBeneficiaryId !== undefined && initialBeneficiaryId === undefined;
  return (
    <RequestsCandidate
      key={unitId}
      unitId={unitId}
      initialBeneficiaryId={initialBeneficiaryId}
      invalidBeneficiaryLink={invalidBeneficiaryLink}
    />
  );
}
