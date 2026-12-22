import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import ReceptionPage from "./reception/page";
import ReferralsPage from "./referrals/page";
import RequestsPage from "./requests/page";

const auth = vi.hoisted(() => ({
  userId: null as string | null,
  current: "aal1",
  next: "aal1",
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`REDIRECT:${path}`);
  },
}));
vi.mock("next/server", () => ({ connection: vi.fn(async () => undefined) }));
vi.mock("../../../../lib/auth/redirects", () => ({
  getAuthRedirectOrigin: vi.fn(() => "http://localhost"),
}));
vi.mock("../../../../lib/auth/synthetic-user", () => ({
  isApprovedSyntheticUser: (id: string | null) => id === "approved",
}));
vi.mock("../../../../lib/security/csp", () => ({
  getCspDeploymentTarget: vi.fn(() => "development"),
}));
vi.mock("../../../../lib/supabase/server", () => ({
  createSupabaseServerComponentClient: async () => ({
    auth: {
      getUser: async () => ({
        data: { user: auth.userId ? { id: auth.userId } : null },
        error: null,
      }),
      mfa: {
        getAuthenticatorAssuranceLevel: async () => ({
          data: { currentLevel: auth.current, nextLevel: auth.next },
          error: null,
        }),
      },
    },
  }),
}));

const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const pages = [
  [
    "reception",
    () =>
      ReceptionPage({
        params: Promise.resolve({ unitId }),
        searchParams: Promise.resolve({}),
      }),
  ],
  [
    "requests",
    () =>
      RequestsPage({
        params: Promise.resolve({ unitId }),
        searchParams: Promise.resolve({}),
      }),
  ],
  ["referrals", () => ReferralsPage({ params: Promise.resolve({ unitId }) })],
] as const;
for (const [name, render] of pages) {
  it(`${name} redirects when no session exists`, async () => {
    auth.userId = null;
    await expect(render()).rejects.toThrow("REDIRECT:/");
  });
  it(`${name} requires MFA at AAL1`, async () => {
    auth.userId = "approved";
    auth.current = "aal1";
    auth.next = "aal1";
    await expect(render()).rejects.toThrow("REDIRECT:/mfa");
  });
  it(`${name} renders for approved AAL2`, async () => {
    auth.userId = "approved";
    auth.current = "aal2";
    auth.next = "aal2";
    await expect(render()).resolves.toBeTruthy();
  });
}
