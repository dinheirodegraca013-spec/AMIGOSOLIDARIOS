import { describe, expect, it } from "vitest";
import { formatCandidateProtocolCode } from "./protocol-code";

describe("formatCandidateProtocolCode", () => {
  it("returns a deterministic, readable label without reducing UUID entropy", () => {
    const id = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
    expect(formatCandidateProtocolCode(id)).toBe(
      "REQ-CCCCCCCCCCCC4CCC8CCCCCCCCCCCCCCC",
    );
    expect(formatCandidateProtocolCode(id)).toBe(
      formatCandidateProtocolCode(id),
    );
  });

  it("produces distinct codes for distinct request UUIDs", () => {
    expect(
      formatCandidateProtocolCode("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"),
    ).not.toBe(
      formatCandidateProtocolCode("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"),
    );
  });

  it.each(["", "not-a-uuid", "00000000-0000-0000-0000-000000000000"])(
    "rejects invalid request ID %s",
    (value) => {
      expect(() => formatCandidateProtocolCode(value)).toThrow(
        "A valid request UUID is required.",
      );
    },
  );
});
