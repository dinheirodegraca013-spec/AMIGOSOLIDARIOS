/**
 * Parser for the minimal M18 vehicle identity fields listed in the candidate
 * scope. It intentionally does not define availability, capacity, custody,
 * assignment, maintenance, or authorization rules; those require institutional
 * decisions before operational use.
 */

export type VehicleIdentity = {
  plate: string;
  make: string;
  model: string;
  year: number;
  category: string;
};

export type VehicleIdentityParseResult =
  | { ok: true; value: VehicleIdentity }
  | { ok: false; field: keyof VehicleIdentity | "input" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  if (!normalized || normalized.length > maxLength) return null;
  for (const character of normalized) {
    const codePoint = character.codePointAt(0);
    if (codePoint !== undefined && codePoint <= 31) return null;
    if (codePoint === 127) return null;
  }
  return normalized;
}

export function parseVehicleIdentity(
  input: unknown,
): VehicleIdentityParseResult {
  if (!isRecord(input)) return { ok: false, field: "input" };
  const allowed = new Set(["plate", "make", "model", "year", "category"]);
  if (Object.keys(input).some((key) => !allowed.has(key)))
    return { ok: false, field: "input" };

  const plate = parseText(input.plate, 16);
  if (!plate) return { ok: false, field: "plate" };
  const make = parseText(input.make, 80);
  if (!make) return { ok: false, field: "make" };
  const model = parseText(input.model, 80);
  if (!model) return { ok: false, field: "model" };
  const category = parseText(input.category, 80);
  if (!category) return { ok: false, field: "category" };
  if (
    !Number.isSafeInteger(input.year) ||
    (input.year as number) < 1 ||
    (input.year as number) > 9999
  ) {
    return { ok: false, field: "year" };
  }

  return {
    ok: true,
    value: {
      plate,
      make,
      model,
      year: input.year as number,
      category,
    },
  };
}
