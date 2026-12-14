import { describe, expect, it } from "vitest";
import { m21 } from "./m21";

describe("protótipo M21", () => {
  it("mantém a estrutura básica do módulo de estoque", () => {
    expect(m21.id).toBe("M21");
    expect(m21.name).toBeTruthy();
    expect(m21.screens.length).toBeGreaterThan(0);
    expect(m21.fields.length).toBeGreaterThan(0);
    expect(m21.columns.length).toBeGreaterThan(0);
    expect(m21.records.length).toBeGreaterThan(0);
  });

  it("usa exemplos genéricos alinhados às colunas exibidas", () => {
    const columnIds = m21.columns.map(({ id }) => id).sort();

    for (const record of m21.records) {
      expect(Object.keys(record.values).sort()).toEqual(columnIds);
      expect(record.values.item).toMatch(/exemplo/i);
      expect(record.values.status).toMatch(/exemplo|fictício|indisponível/i);
    }
  });

  it("não inclui PII ou valores com formato de segredo nos exemplos", () => {
    const values = m21.records.flatMap((record) =>
      Object.values(record.values),
    );
    const sensitivePatterns = [
      /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
      /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/,
      /\b(?:api[_ -]?key|token|password|senha|secret)\b\s*[:=]\s*\S+/i,
      /\beyJ[A-Z0-9_-]{10,}\.[A-Z0-9_-]{10,}\.[A-Z0-9_-]{10,}\b/i,
    ];

    for (const value of values) {
      for (const pattern of sensitivePatterns) {
        expect(value).not.toMatch(pattern);
      }
    }
  });
});
