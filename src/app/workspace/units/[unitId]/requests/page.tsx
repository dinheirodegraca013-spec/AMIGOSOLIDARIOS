import { redirect } from "next/navigation";
import { connection } from "next/server";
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
