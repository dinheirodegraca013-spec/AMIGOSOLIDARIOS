import { isValidUnitId } from "./requests/contract";
import UnitNavigation from "./unit-navigation";

export default async function UnitLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ unitId: string }>;
}) {
  const { unitId } = await params;
  if (!isValidUnitId(unitId)) return children;

  return (
    <>
      <UnitNavigation unitId={unitId} />
      {children}
    </>
  );
}
