import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReferralsCandidate } from "./referrals-candidate";

describe("M08 referrals candidate UI", () => {
  it("keeps outgoing referrals separate from M04 incoming origins", () => {
    const html = renderToStaticMarkup(
      createElement(ReferralsCandidate, {
        unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      }),
    );
    expect(html).toContain("Encaminhamentos expedidos");
    expect(html).toContain("distintos das origens e indicações recebidas");
    expect(html).toContain("O envio não confirma atendimento recebido");
    expect(html).toContain("permanecem bloqueados");
    expect(html).toContain('role="status"');
  });
});
