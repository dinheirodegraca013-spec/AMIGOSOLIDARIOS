import { describe, expect, it } from "vitest";
import {
  isM15OperationalStatus,
  M15_OPERATIONAL_STATUSES,
} from "./operational-status";

describe("M15 operational status candidate", () => {
  it("accepts only the logistics labels listed for M15", () => {
    for (const status of M15_OPERATIONAL_STATUSES) {
      expect(isM15OperationalStatus(status)).toBe(true);
    }
  });

  it("rejects clinical outcomes and malformed values", () => {
    for (const value of [
      "Alta clínica",
      "Resultado terapêutico",
      "",
      null,
      1,
      {},
    ]) {
      expect(isM15OperationalStatus(value)).toBe(false);
    }
  });
});
