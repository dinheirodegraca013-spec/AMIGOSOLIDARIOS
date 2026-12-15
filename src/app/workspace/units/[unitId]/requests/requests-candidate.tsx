"use client";

import { useEffect, useState } from "react";
import {
  isValidUnitId,
  parseRequestsReadResponse,
  type RequestsReadState,
} from "./contract";

export function RequestsCandidate({ unitId }: { unitId: string }) {
  const [state, setState] = useState<RequestsReadState | "loading">("loading");

  useEffect(() => {
    const controller = new AbortController();
    if (!isValidUnitId(unitId)) {
      setState("unavailable");
      return () => controller.abort();
    }

    void fetch(`/api/units/${unitId}/requests`, {
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        let body: unknown;
        try {
          body = await response.json();
        } catch {
          body = null;
        }
        setState(parseRequestsReadResponse(response.status, body));
      })
      .catch(() => {
        if (!controller.signal.aborted) setState("unavailable");
      });

    return () => controller.abort();
  }, [unitId]);

  const message =
    state === "loading"
      ? "Consultando disponibilidade do módulo…"
      : state === "blocked"
        ? "A consulta de solicitações permanece bloqueada até a homologação institucional das regras, campos, estados e permissões. Nenhum protocolo é gerado ou entregue."
        : "Não foi possível validar o acesso ao módulo. Nenhuma solicitação ou protocolo foi exibido.";

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Solicitações e protocolos</h1>
      <p role="status" aria-live="polite">
        {message}
      </p>
      <p className="text-sm text-muted-foreground">Unidade: {unitId}</p>
    </main>
  );
}
