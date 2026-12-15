import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPrototypeModule, prototypeModules } from "@/lib/prototype/modules";
import { M05ReceptionDemo } from "../m05-reception-demo";
import { prototypeScreenByModule } from "../module-screens";
import { PrototypeModuleView } from "../prototype-module-view";

export function generateStaticParams() {
  return prototypeModules.map(({ id }) => ({ moduleId: id.toLowerCase() }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}): Promise<Metadata> {
  const { moduleId } = await params;
  const module = getPrototypeModule(moduleId);
  if (!module) notFound();

  return {
    title: `${module.id} · ${module.name} | SIGS Amigos Solidários`,
    description: `Demonstração sintética de ${module.name}. Sem operação institucional.`,
  };
}

export default async function PrototypeModulePage({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}) {
  const { moduleId } = await params;
  const module = getPrototypeModule(moduleId);
  if (!module) notFound();
  return (
    <main className="min-h-screen bg-[#f4f7f5] text-slate-900">
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-950">
        DEMONSTRAÇÃO — dados fictícios; sem banco, APIs ou serviços conectados.
        Não insira dados reais.
      </div>
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6">
        <Link
          className="text-sm font-medium text-emerald-800 hover:underline"
          href="/prototype"
        >
          ← Todos os módulos
        </Link>
        <Link
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
          href="/"
        >
          Acesso interno
        </Link>
      </header>
      <div className="mx-auto max-w-7xl px-5 pb-12">
        {module.id === "M05" ? (
          <M05ReceptionDemo />
        ) : (
          (() => {
            const Screen = prototypeScreenByModule[module.id];
            return Screen ? (
              <Screen module={module} />
            ) : (
              <PrototypeModuleView module={module} />
            );
          })()
        )}
      </div>
    </main>
  );
}

