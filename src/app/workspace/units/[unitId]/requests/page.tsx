import { redirect } from "next/navigation";
import { connection } from "next/server";
import { RequestsCandidate } from "./requests-candidate";

export const instant = false;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function UnitRequestsPage({
  params,
}: {
  params: Promise<{ unitId: string }>;
}) {
  await connection();
  const { unitId } = await params;
  if (!uuidPattern.test(unitId)) redirect("/workspace/units");
  return <RequestsCandidate unitId={unitId} />;
}
