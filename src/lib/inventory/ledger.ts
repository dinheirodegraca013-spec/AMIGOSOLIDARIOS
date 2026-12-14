/**
 * Candidate M21 projection for replaying an immutable movement ledger.
 * It does not define movement types, reservations, unit conversion, permissions,
 * or whether negative balances are operationally allowed; those decisions are
 * still pending institutional approval.
 */
export type InventoryLedgerMovement = {
  readonly itemId: string;
  readonly locationId: string;
  readonly measureCode: string;
  /** Signed base-10 delta already expressed in the declared measure. */
  readonly quantityDelta: string;
};

export type InventoryLedgerBalance = {
  readonly itemId: string;
  readonly locationId: string;
  readonly measureCode: string;
  readonly balance: string;
};

type Accumulator = {
  readonly itemId: string;
  readonly locationId: string;
  readonly measureCode: string;
  coefficient: bigint;
  scale: number;
};

function parseDecimal(value: string): { coefficient: bigint; scale: number } {
  if (
    typeof value !== "string" ||
    !/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)
  ) {
    throw new TypeError(
      "Quantity delta must be a plain base-10 decimal string",
    );
  }

  const negative = value.startsWith("-");
  const unsigned = negative ? value.slice(1) : value;
  const [whole, fraction = ""] = unsigned.split(".");
  const coefficient = BigInt(`${whole}${fraction}`);

  return {
    coefficient: negative ? -coefficient : coefficient,
    scale: fraction.length,
  };
}

function normalize(coefficient: bigint, scale: number): string {
  if (coefficient === BigInt(0)) return "0";

  let digits = (
    coefficient < BigInt(0) ? -coefficient : coefficient
  ).toString();
  while (scale > 0 && digits.endsWith("0")) {
    digits = digits.slice(0, -1);
    scale -= 1;
  }

  if (scale > 0) digits = digits.padStart(scale + 1, "0");
  const whole = scale === 0 ? digits : digits.slice(0, -scale);
  const fraction = scale === 0 ? "" : `.${digits.slice(-scale)}`;
  return `${coefficient < BigInt(0) ? "-" : ""}${whole}${fraction}`;
}

/** Replays signed deltas without converting units or discarding ledger events. */
export function projectInventoryLedger(
  movements: readonly InventoryLedgerMovement[],
): InventoryLedgerBalance[] {
  if (!Array.isArray(movements)) {
    throw new TypeError("Inventory movements must be an array");
  }

  const balances = new Map<string, Accumulator>();

  for (const movement of movements) {
    if (
      !movement ||
      typeof movement.itemId !== "string" ||
      movement.itemId.trim() !== movement.itemId ||
      movement.itemId.length === 0 ||
      typeof movement.locationId !== "string" ||
      movement.locationId.trim() !== movement.locationId ||
      movement.locationId.length === 0 ||
      typeof movement.measureCode !== "string" ||
      movement.measureCode.trim() !== movement.measureCode ||
      movement.measureCode.length === 0
    ) {
      throw new TypeError("Inventory movement scope is invalid");
    }

    const delta = parseDecimal(movement.quantityDelta);
    const key = JSON.stringify([
      movement.itemId,
      movement.locationId,
      movement.measureCode,
    ]);
    const balance = balances.get(key);

    if (!balance) {
      balances.set(key, {
        ...movement,
        coefficient: delta.coefficient,
        scale: delta.scale,
      });
      continue;
    }

    if (delta.scale > balance.scale) {
      balance.coefficient *= BigInt(10) ** BigInt(delta.scale - balance.scale);
      balance.scale = delta.scale;
    }

    const alignedDelta =
      delta.scale < balance.scale
        ? delta.coefficient * BigInt(10) ** BigInt(balance.scale - delta.scale)
        : delta.coefficient;
    balance.coefficient += alignedDelta;
  }

  return [...balances.values()]
    .map(({ itemId, locationId, measureCode, coefficient, scale }) => ({
      itemId,
      locationId,
      measureCode,
      balance: normalize(coefficient, scale),
    }))
    .sort(
      (left, right) =>
        left.itemId.localeCompare(right.itemId) ||
        left.locationId.localeCompare(right.locationId) ||
        left.measureCode.localeCompare(right.measureCode),
    );
}
