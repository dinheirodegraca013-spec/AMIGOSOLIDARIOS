import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RequestsCandidate } from "./requests-candidate";

describe("M07 candidate screen", () => {
  it("identifies the module and explains that operational access is blocked", () => {
    const html = renderToStaticMarkup(
      createElement(RequestsCandidate, {
        unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      }),
    );
    expect(html).toContain("Solicitações e protocolos");
    expect(html).toContain("Consultando disponibilidade do módulo");
    expect(html).toContain('aria-live="polite"');
  });
});
