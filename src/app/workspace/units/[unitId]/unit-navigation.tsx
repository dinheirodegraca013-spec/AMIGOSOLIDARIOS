"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const unitNavigation = [
  ["Serviços", "services"],
  ["Canais", "contact-channels"],
  ["Categorias (candidato)", "categories"],
  ["Fila", "queue"],
  ["Recepção", "reception"],
  ["Solicitações", "requests"],
  ["Encaminhamentos", "referrals"],
  ["Setores (candidato)", "departments"],
] as const;

export default function UnitNavigation({ unitId }: { unitId: string }) {
  const pathname = usePathname();
  const encodedUnitId = encodeURIComponent(unitId);
  const links = [
    ["Unidades", "/workspace/units"],
    ["Beneficiários", "/workspace/beneficiaries"],
    ...unitNavigation.map(([label, route]) => [
      label,
      `/workspace/units/${encodedUnitId}/${route}`,
    ]),
  ] as const;
  const linkClass =
    "inline-flex min-h-10 items-center rounded-lg border px-3 py-1 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2";

  return (
    <nav
      aria-label="Navegação da unidade"
      className="mx-auto flex max-w-5xl flex-wrap gap-2 px-4 pt-4 sm:px-6 lg:px-8"
    >
      {links.map(([label, href]) => {
        const isCurrent = pathname === href;
        return (
          <Link
            aria-current={isCurrent ? "page" : undefined}
            className={`${linkClass} ${isCurrent ? "border-emerald-900 bg-emerald-900 text-white" : "border-emerald-800 text-emerald-900"}`}
            href={href}
            key={href}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
