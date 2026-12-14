import { describe, expect, it } from "vitest";
import { m19 } from "./m19";

describe("M19 — Assistência e núcleos familiares", () => {
  it("mantém a identificação e a estrutura das linhas demonstrativas", () => {
    expect(m19.id).toBe("M19");
    expect(m19.name).toBe("Assistência e núcleos familiares");
    expect(m19.screens.length).toBeGreaterThan(0);
    expect(m19.columns.length).toBeGreaterThan(0);
    expect(m19.records.length).toBeGreaterThan(0);

    const columnIds = m19.columns.map(({ id }) => id);
    expect(new Set(columnIds).size).toBe(columnIds.length);

    for (const record of m19.records) {
      expect(record.id).toMatch(/^M19-demo-\d+$/);
      expect(Object.keys(record.values).sort()).toEqual([...columnIds].sort());
      expect(
        Object.values(record.values).every(
          (value) => typeof value === "string",
        ),
      ).toBe(true);
    }
  });

  it("usa somente conteúdo demonstrativo sem PII ou segredos aparentes", () => {
    const content = JSON.stringify(m19);
    const sensitivePatterns = [
      /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
      /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/,
      /\b(?:\+?\d{1,3}\s?)?(?:\(?\d{2}\)?\s?)?9?\d{4}[-\s]?\d{4}\b/,
      /\b(?:Bearer\s+|sk_live_|AKIA)[A-Za-z0-9_./+-]{8,}/i,
      /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
    ];

    for (const pattern of sensitivePatterns) {
      expect(content).not.toMatch(pattern);
    }
    expect(m19.records.every(({ id }) => id.startsWith("M19-demo-"))).toBe(
      true,
    );
  });

  it("deixa explícito que elegibilidade e concessão não são automatizadas", () => {
    expect(m19.flow.join(" ")).toMatch(
      /não calcula elegibilidade, prioridade ou concessão de benefício/i,
    );
    expect(m19.notice).toMatch(/protótipo candidato/i);
  });
});
