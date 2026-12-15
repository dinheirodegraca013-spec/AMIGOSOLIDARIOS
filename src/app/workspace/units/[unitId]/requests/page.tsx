import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isValidUnitId } from "./contract";
import { RequestsCandidate } from "./requests-candidate";

export const instant = false;

export default async function UnitRequestsPage({
  params,
}: {
  params: Promise<{ unitId: string }>;
}) {
  await connection();
  const { unitId } = await params;
  if (!isValidUnitId(unitId)) redirect("/workspace/units");
  return <RequestsCandidate unitId={unitId} />;
}
