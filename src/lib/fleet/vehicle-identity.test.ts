import { describe, expect, it } from "vitest";
import { parseVehicleIdentity } from "./vehicle-identity";

describe("parseVehicleIdentity", () => {
  it("normalizes the approved minimal M18 identity fields", () => {
    expect(
      parseVehicleIdentity({
        plate: "  ABC1D23 ",
        make: " Marca ",
        model: " Modelo ",
        year: 2020,
        category: " Utilitário ",
      }),
    ).toEqual({
      ok: true,
      value: {
        plate: "ABC1D23",
        make: "Marca",
        model: "Modelo",
        year: 2020,
        category: "Utilitário",
      },
    });
  });

  it.each([
    [null, "input"],
    [{ plate: "", make: "A", model: "B", year: 2020, category: "C" }, "plate"],
    [{ plate: "A", make: " ", model: "B", year: 2020, category: "C" }, "make"],
    [
      { plate: "A", make: "B", model: "\u0000", year: 2020, category: "C" },
      "model",
    ],
    [
      { plate: "A", make: "B\n", model: "C", year: 2020, category: "D" },
      "make",
    ],
    [{ plate: "A", make: "B", model: "C", year: 1.5, category: "D" }, "year"],
    [{ plate: "A", make: "B", model: "C", year: 0, category: "D" }, "year"],
    [
      { plate: "A", make: "B", model: "C", year: 2020, category: " " },
      "category",
    ],
    [
      {
        plate: "A",
        make: "B",
        model: "C",
        year: 2020,
        category: "D",
        beneficiaryName: "synthetic",
      },
      "input",
    ],
  ] as const)(
    "rejects invalid or out-of-scope identity input",
    (input, field) => {
      expect(parseVehicleIdentity(input)).toEqual({ ok: false, field });
    },
  );
});
