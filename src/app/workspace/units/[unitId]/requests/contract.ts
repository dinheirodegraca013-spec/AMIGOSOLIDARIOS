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
  return isValidUuid(value);
}

export function isValidUuid(value: string): boolean {
  return uuidPattern.test(value);
}

export type RequestsCreateResult =
  | { type: "created"; id: string }
  | { type: "blocked" | "unavailable" };

export function parseRequestsCreateResponse(
  status: number,
  value: unknown,
): RequestsCreateResult {
  if (
    status === 201 &&
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length === 2 &&
    Object.hasOwn(value, "ok") &&
    Object.hasOwn(value, "id") &&
    (value as { ok: unknown }).ok === true &&
    typeof (value as { id: unknown }).id === "string" &&
    uuidPattern.test((value as { id: string }).id)
  ) {
    return { type: "created", id: (value as { id: string }).id.toLowerCase() };
  }
  if (
    status === 403 &&
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length === 1 &&
    Object.hasOwn(value, "ok") &&
    (value as { ok: unknown }).ok === false
  ) {
    return { type: "blocked" };
  }
  return { type: "unavailable" };
}
