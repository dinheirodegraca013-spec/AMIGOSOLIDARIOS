import { describe, expect, it } from "vitest";
import { parseFollowUpCandidateInput } from "./input";

const requestId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const responsibleUserId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

describe("M10 follow-up candidate input validation", () => {
  it("accepts the request link and an explicit-instant deadline", () => {
    expect(
      parseFollowUpCandidateInput({
        requestId,
        responsibleUserId,
        dueAt: "2026-12-15T12:00:00-03:00",
      }),
    ).toEqual({
      requestId,
      responsibleUserId,
      dueAt: "2026-12-15T12:00:00-03:00",
    });
  });

  it("does not require a deadline or responsible user", () => {
    expect(parseFollowUpCandidateInput({ requestId })).toEqual({ requestId });
  });

  it.each([
    null,
    [],
    {},
    { requestId, unrelated: "value" },
    { requestId: "not-a-uuid" },
    { requestId, responsibleUserId: "not-a-uuid" },
    { requestId, dueAt: "2026-12-15T12:00:00" },
    { requestId, dueAt: "2026-02-30T12:00:00Z" },
    { requestId, dueAt: "2026-12-15T25:00:00Z" },
    { requestId, dueAt: " 2026-12-15T12:00:00Z" },
  ])("rejects malformed or unsupported input %#", (value) => {
    expect(parseFollowUpCandidateInput(value)).toBeNull();
  });
});
