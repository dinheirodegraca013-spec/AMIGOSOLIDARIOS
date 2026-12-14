import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isRoleCode, roleCatalog } from "./roles";

const rbacMatrix = readFileSync(
  new URL("../../../docs/04-seguranca/MATRIZ_RBAC.md", import.meta.url),
  "utf8",
);

describe("SIGS RBAC role catalog", () => {
  it("matches the 20 role codes in the approved proposal exactly", () => {
    const matrixCodes = [
      ...rbacMatrix.matchAll(/^\s+`([A-Z_]+)`(?:\s+\([^)]*\))?\s{2,}/gm),
    ].map(([, code]) => code);
    const catalogCodes = roleCatalog.map(({ code }) => code);

    expect(matrixCodes).toHaveLength(20);
    expect(new Set(catalogCodes).size).toBe(20);
    expect(catalogCodes).toEqual(matrixCodes);
    expect(roleCatalog.filter(({ status }) => status === "base")).toHaveLength(
      19,
    );
  });

  it("keeps COUNCIL_MEMBER a candidate without permission or inheritance data", () => {
    const candidate = roleCatalog.find(({ code }) => code === "COUNCIL_MEMBER");

    expect(candidate?.status).toBe("candidate");
    expect(candidate).not.toHaveProperty("permissions");
    expect(candidate).not.toHaveProperty("inherits");
    expect(candidate).not.toHaveProperty("parentRole");
  });

  it("recognizes identifiers without treating them as authorization claims", () => {
    expect(isRoleCode("SUPER_ADMIN")).toBe(true);
    expect(isRoleCode("COUNCIL_MEMBER")).toBe(true);
    expect(isRoleCode("ADMIN")).toBe(false);
    expect(isRoleCode("director")).toBe(false);
    expect(isRoleCode({ role: "SUPER_ADMIN" })).toBe(false);
  });

  it("does not define a hierarchy or inherited permissions", () => {
    expect(roleCatalog.every((role) => !("inherits" in role))).toBe(true);
    expect(roleCatalog.every((role) => !("permissions" in role))).toBe(true);
  });
});
