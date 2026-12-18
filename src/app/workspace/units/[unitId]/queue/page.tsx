import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthRedirectOrigin } from "../../../../../lib/auth/redirects";
import { isApprovedSyntheticUser } from "../../../../../lib/auth/synthetic-user";
import { getCspDeploymentTarget } from "../../../../../lib/security/csp";
import { createSupabaseServerComponentClient } from "../../../../../lib/supabase/server";
import { QueueBoard } from "./queue-board";

export const instant = false;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function UnitQueuePage({
  params,
  searchParams,
}: {
  params: Promise<{ unitId: string }>;
  searchParams: Promise<{ beneficiaryId?: string | string[] }>;
}) {
  await connection();
  const [{ unitId }, query] = await Promise.all([params, searchParams]);
  if (!uuidPattern.test(unitId)) redirect("/workspace/units");
  const rawBeneficiaryId = query.beneficiaryId;
  const beneficiaryId =
    typeof rawBeneficiaryId === "string" && uuidPattern.test(rawBeneficiaryId)
      ? rawBeneficiaryId.toLowerCase()
      : undefined;
  const invalidBeneficiaryLink =
    rawBeneficiaryId !== undefined && beneficiaryId === undefined;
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
  if (allowed)
    return (
      <QueueBoard
        unitId={unitId}
        initialBeneficiaryId={beneficiaryId}
        invalidBeneficiaryLink={invalidBeneficiaryLink}
      />
    );
  if (requiresMfa) redirect("/mfa");
  redirect(sessionExpired ? "/?session=expired" : "/");
}
