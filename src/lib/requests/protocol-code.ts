/**
 * Provisional display code derived from the request's random UUID.
 * The format is a technical candidate only and is not institutionally approved.
 */
export function formatCandidateProtocolCode(requestId: string): string {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      requestId,
    )
  ) {
    throw new TypeError("A valid request UUID is required.");
  }

  return `REQ-${requestId.replaceAll("-", "").toUpperCase()}`;
}
