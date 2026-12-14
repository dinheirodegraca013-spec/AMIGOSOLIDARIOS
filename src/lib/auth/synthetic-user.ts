import "server-only";

const UUID_PATTERN = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function allowsSyntheticAuth(environment: Record<string, string | undefined>) {
  if (environment.VERCEL_ENV === "preview") return true;
  if (environment.VERCEL_ENV === "development")
    return environment.NODE_ENV === "development";
  if (environment.VERCEL_ENV !== undefined) return false;
  return environment.NODE_ENV === "development";
}

export function getApprovedSyntheticUserId(
  environment: Record<string, string | undefined> = process.env,
): string | null {
  if (!allowsSyntheticAuth(environment)) return null;
  const userId = environment.SIGS_DEV_AUTH_TEST_USER_ID;
  return userId && UUID_PATTERN.test(userId) ? userId.toLowerCase() : null;
}

export function getApprovedSyntheticUserEmail(
  environment: Record<string, string | undefined> = process.env,
): string | null {
  if (!getApprovedSyntheticUserId(environment)) return null;
  const email = environment.SIGS_DEV_AUTH_TEST_USER_EMAIL?.trim();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return null;
  return email.toLowerCase();
}

export function isApprovedSyntheticUser(
  userId: string | null | undefined,
  environment: Record<string, string | undefined> = process.env,
): boolean {
  const approvedUserId = getApprovedSyntheticUserId(environment);
  return Boolean(
    userId && approvedUserId && userId.toLowerCase() === approvedUserId,
  );
}
