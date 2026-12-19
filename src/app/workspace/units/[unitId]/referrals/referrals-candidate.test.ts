import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReferralsCandidate } from "./referrals-candidate";

describe("M08 referrals candidate UI", () => {
  it("keeps outgoing referrals separate from M04 incoming origins", () => {
    const html = renderToStaticMarkup(createElement(ReferralsCandidate, {}));
    expect(html).toContain("Encaminhamentos expedidos");
    expect(html).toContain("distintos das origens e indicações recebidas");
    expect(html).toContain("O envio não confirma atendimento recebido");
    expect(html).toContain("permanecem bloqueados");
    expect(html).toContain("ENC-DEMO-001");
    expect(html).toContain("ENC-DEMO-002");
    expect(html).toContain("nenhum registro vem da unidade ou da fila M07");
    expect(html).toContain("Ações de envio, aprovação, alteração de etapa");
    expect(html).not.toContain("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    expect(html).toContain('role="status"');
  });
});
