"use server";

import { createSupabaseServerActionClient } from "../../lib/supabase/server";

type SignOutActionState = "signed-out" | "failed" | null;

export async function signOutAction(
  _previousState: SignOutActionState,
  _formData: FormData,
): Promise<Exclude<SignOutActionState, null>> {
  try {
    const client = await createSupabaseServerActionClient();
    const { error } = await client.auth.signOut({ scope: "local" });
    return error ? "failed" : "signed-out";
  } catch {
    return "failed";
  }
}
