import { connection } from "next/server";
import { readRecoveryConfig } from "../lib/auth/recovery";
import { getApprovedSyntheticUserEmail } from "../lib/auth/synthetic-user";
import { LoginForm } from "./login-form";

export const instant = false;

export default async function Home() {
  await connection();
  return (
    <LoginForm
      recoveryConfigured={Boolean(readRecoveryConfig())}
      signInConfigured={Boolean(getApprovedSyntheticUserEmail())}
      productionEnvironment={process.env.VERCEL_ENV === "production"}
    />
  );
}
