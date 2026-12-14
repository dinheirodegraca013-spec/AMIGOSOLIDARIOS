"use client";

export function RequestsCandidate({ unitId }: { unitId: string }) {
  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Solicitações e protocolos</h1>
      <p role="status">
        Módulo candidato em revisão. O acesso permanece bloqueado até
        homologação institucional das permissões, campos e transições.
      </p>
      <p className="text-sm text-muted-foreground">Unidade: {unitId}</p>
    </main>
  );
}
