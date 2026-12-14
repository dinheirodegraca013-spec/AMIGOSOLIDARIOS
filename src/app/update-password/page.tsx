import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  readRecoveryConfig,
  readRecoverySession,
  recoverySessionCookie,
} from "../../lib/auth/recovery";
import { UpdatePasswordForm } from "./update-password-form";

export const instant = false;

export default async function UpdatePasswordPage() {
  await connection();
  const config = readRecoveryConfig();
  const cookieStore = await cookies();
  if (!config) redirect("/");
  const marker = readRecoverySession(
    cookieStore.get(recoverySessionCookie)?.value,
    config,
  );
  if (!marker) redirect("/");

  return <UpdatePasswordForm />;
}
