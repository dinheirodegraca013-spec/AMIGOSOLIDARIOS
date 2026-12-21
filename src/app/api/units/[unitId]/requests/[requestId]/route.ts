import type { NextRequest } from "next/server";
import {
  authorizeRequests,
  authResponse,
  dbFailure,
  type RouteContext,
  validUuid,
} from "../shared";

const statuses = new Set([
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

function parseRequest(value: unknown) {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const row = value as Record<string, unknown>;
  if (
    !validUuid(row.id) ||
    typeof row.status !== "string" ||
    !statuses.has(row.status) ||
    typeof row.form_id !== "string" ||
    !/^F0[1-8]$/.test(row.form_id) ||
    row.form_version !== 1 ||
    typeof row.created_at !== "string" ||
    !Number.isFinite(Date.parse(row.created_at))
  )
    return null;
  return {
    id: row.id.toLowerCase(),
    status: row.status,
    formId: row.form_id,
    formVersion: 1,
    createdAt: row.created_at,
  };
}

function parseEvents(value: unknown) {
  if (!Array.isArray(value)) return null;
  const events = value.map((item) => {
    if (typeof item !== "object" || item === null || Array.isArray(item))
      return null;
    const event = item as Record<string, unknown>;
    const eventType = event.event_type;
    const previousStatus = event.previous_status;
    const nextStatus = event.next_status;
    if (
      (eventType !== "created" &&
        eventType !== "status_changed" &&
        eventType !== "commented") ||
      (previousStatus !== null &&
        (typeof previousStatus !== "string" ||
          !statuses.has(previousStatus))) ||
      (nextStatus !== null &&
        (typeof nextStatus !== "string" || !statuses.has(nextStatus))) ||
      (eventType === "created" &&
        (previousStatus !== null || nextStatus !== "open")) ||
      (eventType === "status_changed" &&
        (previousStatus === null || nextStatus === null)) ||
      (eventType === "commented" &&
        (previousStatus !== null || nextStatus !== null)) ||
      typeof event.occurred_at !== "string" ||
      !Number.isFinite(Date.parse(event.occurred_at))
    )
      return null;
    return {
      type: eventType,
      previousStatus,
      nextStatus,
      occurredAt: event.occurred_at,
    };
  });
  return events.some((event) => event === null) ? null : events;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { unitId: raw, requestId } = await context.params;
  if (
    !validUuid(raw) ||
    !validUuid(requestId) ||
    request.nextUrl.searchParams.size !== 0
  )
    return authResponse(400, { ok: false });
  const checked = await authorizeRequests(request, raw.toLowerCase(), "read");
  if ("denied" in checked) return checked.denied;
  try {
    const { data: requestRows, error: requestError } = await checked.client.rpc(
      "sigs_requests_list",
      {
        p_unit_id: raw.toLowerCase(),
        p_beneficiary_id: null,
        p_request_id: requestId.toLowerCase(),
        p_page: 1,
        p_page_size: 1,
      },
    );
    if (requestError) return dbFailure(requestError, checked.response);
    if (!Array.isArray(requestRows))
      return authResponse(503, { ok: false }, checked.response);
    if (requestRows.length === 0)
      return authResponse(404, { ok: false }, checked.response);
    if (requestRows.length !== 1)
      return authResponse(503, { ok: false }, checked.response);
    const requestRecord = parseRequest(requestRows[0]);
    if (!requestRecord)
      return authResponse(503, { ok: false }, checked.response);

    const { data: eventRows, error: eventsError } = await checked.client.rpc(
      "sigs_request_events",
      { p_unit_id: raw.toLowerCase(), p_request_id: requestId.toLowerCase() },
    );
    if (eventsError) return dbFailure(eventsError, checked.response);
    const events = parseEvents(eventRows);
    if (!events) return authResponse(503, { ok: false }, checked.response);
    return authResponse(
      200,
      { ok: true, request: requestRecord, events },
      checked.response,
    );
  } catch {
    return authResponse(503, { ok: false }, checked.response);
  }
}
