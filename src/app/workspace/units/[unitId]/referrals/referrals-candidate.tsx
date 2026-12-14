"use client";

export function ReferralsCandidate({ unitId }: { unitId: string }) {
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Encaminhamentos expedidos</h1>
      <p role="status">
        Rascunho local do M08. Acesso e gravação permanecem bloqueados até a
        homologação das permissões, dos estados, dos prazos e do vínculo com a
        solicitação M07.
      </p>
      <p>
        Encaminhamentos expedidos são distintos das origens e indicações
        recebidas registradas em M04. O envio não confirma atendimento recebido.
      </p>
      <p className="text-sm text-muted-foreground">Unidade: {unitId}</p>
    </main>
  );
}
