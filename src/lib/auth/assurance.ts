import "server-only";

type AssuranceClient = {
  auth: {
    mfa: {
      getAuthenticatorAssuranceLevel: () => Promise<{
        data?: {
          currentLevel?: string | null;
          nextLevel?: string | null;
        } | null;
        error?: unknown | null;
      }>;
    };
  };
};

/** Returns true only when the request-scoped Supabase session is at AAL2. */
export async function hasCurrentAal2Session(
  client: AssuranceClient,
): Promise<boolean> {
  try {
    const { data, error } =
      await client.auth.mfa.getAuthenticatorAssuranceLevel();
    return !error && data?.currentLevel === "aal2" && data.nextLevel === "aal2";
  } catch {
    return false;
  }
}
