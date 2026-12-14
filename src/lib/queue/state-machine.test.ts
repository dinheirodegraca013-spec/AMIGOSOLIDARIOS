import { describe, expect, it } from "vitest";
import {
  getQueueTransition,
  isQueueAction,
  isQueueStatus,
  QUEUE_STATUSES,
  type QueueAction,
  type QueueStatus,
} from "./state-machine";

describe("queue state machine", () => {
  it.each([
    ["waiting", "call", "called", false],
    ["called", "recall", "called", false],
    ["called", "start_service", "in_service", false],
    ["in_service", "complete", "completed", false],
    ["waiting", "withdraw", "withdrawn", false],
    ["called", "withdraw", "withdrawn", false],
    ["waiting", "cancel", "cancelled", false],
    ["called", "cancel", "cancelled", false],
    ["called", "no_show", "no_show", false],
    ["waiting", "transfer", "transferred", true],
    ["called", "transfer", "transferred", true],
    ["in_service", "transfer", "transferred", true],
  ] as const)(
    "allows %s -> %s as %s",
    (from, action, status, createsPassage) => {
      expect(getQueueTransition(from, action)).toMatchObject({
        status,
        createsPassage,
      });
    },
  );

  it("does not allow unregistered transitions, generic calls, or terminal reopening", () => {
    const disallowed: readonly [QueueStatus, QueueAction][] = [
      ["called", "call"],
      ["in_service", "call"],
      ["waiting", "recall"],
      ["waiting", "start_service"],
      ["called", "complete"],
      ["in_service", "withdraw"],
      ["in_service", "cancel"],
      ["waiting", "no_show"],
      ["completed", "call"],
      ["withdrawn", "transfer"],
      ["cancelled", "call"],
      ["no_show", "start_service"],
      ["transferred", "recall"],
    ];

    for (const [status, action] of disallowed) {
      expect(getQueueTransition(status, action)).toBeNull();
    }
  });

  it("recognizes only the declared statuses and actions", () => {
    expect(QUEUE_STATUSES).toHaveLength(8);
    expect(isQueueStatus("waiting")).toBe(true);
    expect(isQueueStatus("queued")).toBe(false);
    expect(isQueueAction("recall")).toBe(true);
    expect(isQueueAction("set_status")).toBe(false);
    expect(isQueueAction(null)).toBe(false);
  });
});
