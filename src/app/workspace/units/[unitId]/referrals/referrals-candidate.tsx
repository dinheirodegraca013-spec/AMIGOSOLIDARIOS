"use client";

import { m08 } from "../../../../../lib/prototype/modules/m08";

export function ReferralsCandidate() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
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
      <section aria-labelledby="m08-synthetic-title" className="space-y-3">
        <h2 className="text-lg font-semibold" id="m08-synthetic-title">
          Exemplos sintéticos
        </h2>
        <p className="text-sm text-muted-foreground">
          Dados fixos para revisão do fluxo; nenhum registro vem da unidade ou
          da fila M07.
        </p>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">
              Exemplos fictícios de encaminhamentos M08
            </caption>
            <thead>
              <tr>
                <th className="p-3" scope="col">
                  Protocolo demonstrativo
                </th>
                <th className="p-3" scope="col">
                  Destino fictício
                </th>
                <th className="p-3" scope="col">
                  Etapa demonstrativa
                </th>
                <th className="p-3" scope="col">
                  Retorno
                </th>
              </tr>
            </thead>
            <tbody>
              {m08.records.map(({ id, values }) => (
                <tr className="border-t" key={id}>
                  <td className="p-3">{values.protocol}</td>
                  <td className="p-3">
                    {values.internalDestination !== "—"
                      ? values.internalDestination
                      : values.externalDestination}
                  </td>
                  <td className="p-3">{values.status}</td>
                  <td className="p-3">{values.return}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section aria-labelledby="m08-handoff-title" className="space-y-2">
        <h2 className="text-lg font-semibold" id="m08-handoff-title">
          Fluxo candidato para revisão
        </h2>
        <ol className="list-decimal space-y-2 pl-6 text-sm">
          {m08.flow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
        Ações de envio, aprovação, alteração de etapa, notificação e gravação
        não estão disponíveis. Os exemplos não definem transições
        institucionais.
      </p>
    </main>
  );
}
