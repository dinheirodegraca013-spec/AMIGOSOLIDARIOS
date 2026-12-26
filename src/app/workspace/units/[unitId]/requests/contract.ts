const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type RequestSummary = {
  id: string;
  status: string;
  formId: string;
  formVersion: 1;
  createdAt: string;
};

export type RequestHistoryEvent = {
  type: "created" | "status_changed" | "commented";
  previousStatus: string | null;
  nextStatus: string | null;
  occurredAt: string;
};

export type RequestsReadState =
  | { type: "blocked" | "unavailable" }
  | {
      type: "ready";
      page: number;
      pageSize: number;
      requests: RequestSummary[];
    };

export type RequestHistoryState =
  | { type: "blocked" | "unavailable" | "not_found" }
  | { type: "ready"; request: RequestSummary; events: RequestHistoryEvent[] };

const requestStatuses = new Set([
  "open",
  "triage",
  "analysis",
  "awaiting_documentation",
  "awaiting_availability",
  "awaiting_third_parties",
  "in_progress",
  "partially_fulfilled",
  "resolved",
  "denied",
  "cancelled",
  "reopened",
]);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseSummary(value: unknown): RequestSummary | null {
  if (!isObject(value)) return null;
  const keys = Object.keys(value).sort();
  if (
    keys.join(",") !== "createdAt,formId,formVersion,id,status" ||
    typeof value.id !== "string" ||
    !uuidPattern.test(value.id) ||
    typeof value.status !== "string" ||
    !requestStatuses.has(value.status) ||
    typeof value.formId !== "string" ||
    !/^F0[1-8]$/.test(value.formId) ||
    value.formVersion !== 1 ||
    typeof value.createdAt !== "string" ||
    !Number.isFinite(Date.parse(value.createdAt))
  )
    return null;
  return {
    id: value.id.toLowerCase(),
    status: value.status,
    formId: value.formId,
    formVersion: 1,
    createdAt: value.createdAt,
  };
}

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
    return { type: "blocked" };
  }
  if (
    status !== 200 ||
    !isObject(value) ||
    Object.keys(value).sort().join(",") !== "ok,page,pageSize,requests" ||
    value.ok !== true ||
    !Number.isInteger(value.page) ||
    (value.page as number) < 1 ||
    (value.page as number) > 1000 ||
    !Number.isInteger(value.pageSize) ||
    (value.pageSize as number) < 1 ||
    (value.pageSize as number) > 50 ||
    !Array.isArray(value.requests)
  )
    return { type: "unavailable" };
  const requests = value.requests.map(parseSummary);
  if (requests.some((request) => request === null))
    return { type: "unavailable" };
  return {
    type: "ready",
    page: value.page as number,
    pageSize: value.pageSize as number,
    requests: requests as RequestSummary[],
  };
}

export function parseRequestHistoryResponse(
  status: number,
  value: unknown,
  expectedRequestId: string,
): RequestHistoryState {
  if (
    status === 403 &&
    isObject(value) &&
    value.ok === false &&
    Object.keys(value).length === 1
  )
    return { type: "blocked" };
  if (
    status === 404 &&
    isObject(value) &&
    value.ok === false &&
    Object.keys(value).length === 1
  )
    return { type: "not_found" };
  if (
    status !== 200 ||
    !isObject(value) ||
    Object.keys(value).sort().join(",") !== "events,ok,request" ||
    value.ok !== true ||
    !Array.isArray(value.events)
  )
    return { type: "unavailable" };
  const request = parseSummary(value.request);
  if (!request || request.id !== expectedRequestId.toLowerCase())
    return { type: "unavailable" };
  const events = value.events.map((item): RequestHistoryEvent | null => {
    if (!isObject(item)) return null;
    const keys = Object.keys(item).sort();
    if (
      keys.join(",") !== "nextStatus,occurredAt,previousStatus,type" ||
      (item.type !== "created" &&
        item.type !== "status_changed" &&
        item.type !== "commented") ||
      (item.previousStatus !== null &&
        (typeof item.previousStatus !== "string" ||
          !requestStatuses.has(item.previousStatus))) ||
      (item.nextStatus !== null &&
        (typeof item.nextStatus !== "string" ||
          !requestStatuses.has(item.nextStatus))) ||
      (item.type === "created" &&
        (item.previousStatus !== null || item.nextStatus !== "open")) ||
      (item.type === "status_changed" &&
        (item.previousStatus === null || item.nextStatus === null)) ||
      (item.type === "commented" &&
        (item.previousStatus !== null || item.nextStatus !== null)) ||
      typeof item.occurredAt !== "string" ||
      !Number.isFinite(Date.parse(item.occurredAt))
    )
      return null;
    return {
      type: item.type,
      previousStatus: item.previousStatus as string | null,
      nextStatus: item.nextStatus as string | null,
      occurredAt: item.occurredAt,
    };
  });
  if (events.some((event) => event === null)) return { type: "unavailable" };
  return { type: "ready", request, events: events as RequestHistoryEvent[] };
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
