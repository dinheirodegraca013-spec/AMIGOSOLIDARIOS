"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { CspDeploymentTarget } from "../security/csp";
import { readSupabasePublicConfig } from "./config";

// Derive this target in a server-only context; VERCEL_ENV is not browser-visible.
export function createSupabaseBrowserClient(target: CspDeploymentTarget) {
  const config = readSupabasePublicConfig(
    {
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    },
    target,
  );

  return createBrowserClient(config.url, config.publishableKey);
}
