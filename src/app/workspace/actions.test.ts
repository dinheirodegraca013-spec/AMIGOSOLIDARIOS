import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { createSupabaseServerActionClient } = vi.hoisted(() => ({
  createSupabaseServerActionClient: vi.fn(),
}));

vi.mock("../../lib/supabase/server", () => ({
  createSupabaseServerActionClient,
}));

import { signOutAction } from "./actions";

beforeEach(() => createSupabaseServerActionClient.mockReset());
afterEach(() => vi.restoreAllMocks());

it("ends only the current session and reports successful logout", async () => {
  const signOut = vi.fn().mockResolvedValue({ error: null });
  createSupabaseServerActionClient.mockResolvedValue({ auth: { signOut } });

  await expect(signOutAction(null, new FormData())).resolves.toBe("signed-out");
  expect(signOut).toHaveBeenCalledExactlyOnceWith({ scope: "local" });
});

it("does not claim logout when Auth returns an error", async () => {
  const signOut = vi
    .fn()
    .mockResolvedValue({ error: { message: "private provider detail" } });
  createSupabaseServerActionClient.mockResolvedValue({ auth: { signOut } });

  await expect(signOutAction(null, new FormData())).resolves.toBe("failed");
});
