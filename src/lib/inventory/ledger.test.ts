import { describe, expect, it } from "vitest";
import { projectInventoryLedger } from "./ledger";

describe("M21 inventory ledger projection", () => {
  it("reconstructs balances from signed events without overwriting history", () => {
    expect(
      projectInventoryLedger([
        {
          itemId: "item-a",
          locationId: "unit-a",
          measureCode: "unit",
          quantityDelta: "12",
        },
        {
          itemId: "item-a",
          locationId: "unit-a",
          measureCode: "unit",
          quantityDelta: "-3",
        },
      ]),
    ).toEqual([
      {
        itemId: "item-a",
        locationId: "unit-a",
        measureCode: "unit",
        balance: "9",
      },
    ]);
  });

  it("keeps different locations and measurement units separate", () => {
    expect(
      projectInventoryLedger([
        {
          itemId: "item-a",
          locationId: "unit-a",
          measureCode: "kg",
          quantityDelta: "1.5",
        },
        {
          itemId: "item-a",
          locationId: "unit-b",
          measureCode: "kg",
          quantityDelta: "2",
        },
        {
          itemId: "item-a",
          locationId: "unit-a",
          measureCode: "unit",
          quantityDelta: "4",
        },
      ]),
    ).toEqual([
      {
        itemId: "item-a",
        locationId: "unit-a",
        measureCode: "kg",
        balance: "1.5",
      },
      {
        itemId: "item-a",
        locationId: "unit-a",
        measureCode: "unit",
        balance: "4",
      },
      {
        itemId: "item-a",
        locationId: "unit-b",
        measureCode: "kg",
        balance: "2",
      },
    ]);
  });

  it("sums mixed decimal scales exactly", () => {
    expect(
      projectInventoryLedger([
        {
          itemId: "item-a",
          locationId: "unit-a",
          measureCode: "kg",
          quantityDelta: "1.50",
        },
        {
          itemId: "item-a",
          locationId: "unit-a",
          measureCode: "kg",
          quantityDelta: "0.005",
        },
        {
          itemId: "item-a",
          locationId: "unit-a",
          measureCode: "kg",
          quantityDelta: "-0.25",
        },
      ]),
    ).toEqual([
      {
        itemId: "item-a",
        locationId: "unit-a",
        measureCode: "kg",
        balance: "1.255",
      },
    ]);
  });

  it.each(["", " 1", "1 ", "1e3", "NaN", "Infinity", "1,5"])(
    "rejects an invalid quantity delta: %j",
    (quantityDelta) => {
      expect(() =>
        projectInventoryLedger([
          {
            itemId: "item-a",
            locationId: "unit-a",
            measureCode: "unit",
            quantityDelta,
          },
        ]),
      ).toThrow(TypeError);
    },
  );
});
