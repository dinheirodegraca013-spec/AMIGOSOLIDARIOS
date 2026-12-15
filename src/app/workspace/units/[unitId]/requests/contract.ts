const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type RequestsReadState = "blocked" | "unavailable";

export function parseRequestsReadResponse(
  status: number,
  value: unknown,
): RequestsReadState {
  if (
    status === 403 &&
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length === 1 &&
    Object.hasOwn(value, "ok") &&
    (value as { ok: unknown }).ok === false
  ) {
    return "blocked";
  }
  return "unavailable";
}

export function isValidUnitId(value: string): boolean {
  return uuidPattern.test(value);
}
