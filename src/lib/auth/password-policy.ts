export const minimumRecoveryPasswordLength = 12;
export const maximumRecoveryPasswordBytes = 72;

export function isRecoveryPassword(value: unknown): value is string {
  return (
    typeof value === "string" &&
    Array.from(value).length >= minimumRecoveryPasswordLength &&
    new TextEncoder().encode(value).length <= maximumRecoveryPasswordBytes
  );
}
