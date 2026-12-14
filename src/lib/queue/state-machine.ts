export const QUEUE_STATUSES = [
  "waiting",
  "called",
  "in_service",
  "transferred",
  "completed",
  "withdrawn",
  "cancelled",
  "no_show",
] as const;

export type QueueStatus = (typeof QUEUE_STATUSES)[number];

export type QueueAction =
  | "call"
  | "recall"
  | "start_service"
  | "complete"
  | "withdraw"
  | "cancel"
  | "no_show"
  | "transfer";

export type QueueEventType =
  | "called"
  | "recalled"
  | "service_started"
  | "completed"
  | "withdrawn"
  | "cancelled"
  | "no_show"
  | "transferred";

export interface QueueTransition {
  readonly status: QueueStatus;
  readonly eventType: QueueEventType;
  readonly createsPassage: boolean;
}

const TRANSITIONS: Readonly<
  Record<QueueStatus, Partial<Record<QueueAction, QueueTransition>>>
> = {
  waiting: {
    call: { status: "called", eventType: "called", createsPassage: false },
    withdraw: {
      status: "withdrawn",
      eventType: "withdrawn",
      createsPassage: false,
    },
    cancel: {
      status: "cancelled",
      eventType: "cancelled",
      createsPassage: false,
    },
    transfer: {
      status: "transferred",
      eventType: "transferred",
      createsPassage: true,
    },
  },
  called: {
    recall: { status: "called", eventType: "recalled", createsPassage: false },
    start_service: {
      status: "in_service",
      eventType: "service_started",
      createsPassage: false,
    },
    withdraw: {
      status: "withdrawn",
      eventType: "withdrawn",
      createsPassage: false,
    },
    cancel: {
      status: "cancelled",
      eventType: "cancelled",
      createsPassage: false,
    },
    no_show: {
      status: "no_show",
      eventType: "no_show",
      createsPassage: false,
    },
    transfer: {
      status: "transferred",
      eventType: "transferred",
      createsPassage: true,
    },
  },
  in_service: {
    complete: {
      status: "completed",
      eventType: "completed",
      createsPassage: false,
    },
    transfer: {
      status: "transferred",
      eventType: "transferred",
      createsPassage: true,
    },
  },
  transferred: {},
  completed: {},
  withdrawn: {},
  cancelled: {},
  no_show: {},
};

export function getQueueTransition(
  status: QueueStatus,
  action: QueueAction,
): QueueTransition | null {
  return TRANSITIONS[status]?.[action] ?? null;
}

export function isQueueStatus(value: unknown): value is QueueStatus {
  return (
    typeof value === "string" &&
    (QUEUE_STATUSES as readonly string[]).includes(value)
  );
}

export function isQueueAction(value: unknown): value is QueueAction {
  return (
    typeof value === "string" &&
    [
      "call",
      "recall",
      "start_service",
      "complete",
      "withdraw",
      "cancel",
      "no_show",
      "transfer",
    ].includes(value)
  );
}
