import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ReceptionDesk } from "./reception-desk";

export const instant = false;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function UnitReceptionPage({
  params,
  searchParams,
}: {
  params: Promise<{ unitId: string }>;
  searchParams: Promise<{ beneficiaryId?: string | string[] }>;
}) {
  await connection();
  const [{ unitId }, query] = await Promise.all([params, searchParams]);
  if (!uuidPattern.test(unitId)) redirect("/workspace/units");
  const beneficiaryId =
    typeof query.beneficiaryId === "string" &&
    uuidPattern.test(query.beneficiaryId)
      ? query.beneficiaryId.toLowerCase()
      : undefined;
  return <ReceptionDesk unitId={unitId} initialBeneficiaryId={beneficiaryId} />;
}
