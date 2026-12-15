import { describe, expect, it } from "vitest";
import { prototypeModules } from ".";

const sensitivePatterns = [
  /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
  /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/,
  /\b(?:Bearer\s+|sk_live_|AKIA)[A-Za-z0-9_./+-]{8,}/i,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
];

describe("catálogo do protótipo visual", () => {
  it("expõe exatamente os 37 módulos com IDs únicos", () => {
    expect(prototypeModules).toHaveLength(37);
    expect(new Set(prototypeModules.map(({ id }) => id)).size).toBe(37);
    expect(prototypeModules.map(({ id }) => id)).toEqual(
      Array.from(
        { length: 37 },
        (_, index) => `M${String(index + 1).padStart(2, "0")}`,
      ),
    );
  });

  it.each(prototypeModules.map((module) => [module.id, module] as const))(
    "%s tem uma estrutura demonstrativa válida e não inclui PII ou segredos",
    (_id, module) => {
      expect(module.name.trim()).not.toBe("");
      expect(module.screens.length).toBeGreaterThan(0);
      expect(module.maturity).toMatch(/^(base|candidate|proposed)$/);
      for (const record of module.records) {
        expect(record.id).toMatch(/(?:demo|example)/i);
        for (const column of module.columns) {
          expect(typeof record.values[column.id]).toBe("string");
        }
      }
      const serialized = JSON.stringify(module);
      for (const pattern of sensitivePatterns)
        expect(serialized).not.toMatch(pattern);
    },
  );

  it("mantém F03 e F08 como demonstrações sem upload ou persistência", () => {
    const curriculum = prototypeModules.find(({ id }) => id === "M36");
    const equipment = prototypeModules.find(({ id }) => id === "M37");
    expect(curriculum?.maturity).toBe("proposed");
    expect(equipment?.maturity).toBe("proposed");
    expect(curriculum?.notice).toMatch(
      /não use dados pessoais|sem dados reais/i,
    );
    expect(equipment?.notice).toMatch(
      /dados fictícios|não use dados pessoais|sem dados reais/i,
    );
  });
});
