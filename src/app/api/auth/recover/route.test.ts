import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getRecoverySupabaseOrigin } from "../../../../lib/auth/recovery";

vi.mock("server-only", () => ({}));

const scheduled: Array<() => Promise<void>> = [];
vi.mock("next/server", async (load) => ({
  ...(await load<typeof import("next/server")>()),
  after: (callback: () => Promise<void>) => scheduled.push(callback),
}));

async function runScheduled() {
  await Promise.all(scheduled.splice(0).map((callback) => callback()));
}

const {
  POST = async (_request: NextRequest) => new Response(null, { status: 501 }),
} =
  (Object.values(import.meta.glob("./route.ts", { eager: true }))[0] as
    | typeof import("./route")
    | undefined) ?? {};

const recipient = "sigs-synthetic@example.org";
const approvedUserId = "27e22c10-9e4d-4af7-9861-417b72d291e0";

function request(email: string, headers: Record<string, string> = {}) {
  return new NextRequest("http://127.0.0.1:3000/api/auth/recover", {
    method: "POST",
    headers: {
      Origin: "http://127.0.0.1:3000",
      Host: "127.0.0.1:3000",
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify({ email }),
  });
}

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_URL",
    "https://ephujmowttoqckmlizpm.supabase.co",
  );
  vi.stubEnv(
    "NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST",
    "ephujmowttoqckmlizpm.supabase.co",
  );
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ["sb", "publishable", "abcdefghijklmnopqrstuv", "12345678"].join("_"),
  );
  vi.stubEnv(
    "SIGS_DEV_RECOVERY_SIGNING_KEY",
    Buffer.alloc(32, 7).toString("base64url"),
  );
  vi.stubEnv("SIGS_DEV_RECOVERY_EMAIL_APPROVED", "true");
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", approvedUserId);
  vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_EMAIL", recipient);
  vi.stubEnv("SIGS_DEV_RECOVERY_TEST_EMAIL", recipient);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it("uses the approved callback with PKCE and authorizes delivery for only the configured synthetic account", async () => {
  const send = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json({}));
  const allowed = await POST(request(recipient));
  const other = await POST(request("other@example.org"));
  expect(send).not.toHaveBeenCalled();
  await runScheduled();

  expect(allowed.status).toBe(202);
  expect(other.status).toBe(202);
  expect(await allowed.json()).toEqual(await other.json());
  expect(send).toHaveBeenCalledTimes(1);
  const [url, options] = send.mock.calls[0];
  const authUrl = new URL(String(url));
  expect(authUrl.pathname).toBe("/auth/v1/recover");
  const redirectTo = new URL(String(authUrl.searchParams.get("redirect_to")));
  expect(redirectTo.origin).toBe("http://127.0.0.1:3000");
  expect(redirectTo.pathname).toBe("/auth/callback");
  expect(redirectTo.searchParams.get("sb_flow_id")).toMatch(/^[\w-]{8,64}$/);
  expect(JSON.parse(String(options?.body))).toMatchObject({
    email: recipient,
    code_challenge_method: "s256",
  });
  for (const response of [allowed, other]) {
    expect(response.headers.get("Set-Cookie")).toContain("-code-verifier=");
    expect(response.headers.get("Set-Cookie")).toContain(
      "sigs-recovery-intent=",
    );
    expect(response.headers.get("Set-Cookie")).toContain("HttpOnly");
    expect(response.headers.get("Cache-Control")).toBe(
      "private, no-cache, no-store, must-revalidate, max-age=0",
    );
  }
  expect(allowed.headers.getSetCookie()).toHaveLength(
    other.headers.getSetCookie().length,
  );
});

it("allows recovery mail to the local Supabase stack only in development", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:25432");
  const send = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json({}));

  const local = await POST(request(recipient));
  await runScheduled();

  expect(local.status).toBe(202);
  expect(send).toHaveBeenCalledTimes(1);
  expect(new URL(String(send.mock.calls[0][0])).origin).toBe(
    "http://127.0.0.1:25432",
  );

  vi.clearAllMocks();
  scheduled.length = 0;
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv(
    "VERCEL_URL",
    "amigosolidariosofc-abc-dinheirodegraca013-specs-projects.vercel.app",
  );
  expect(getRecoverySupabaseOrigin()).toBeUndefined();
  expect(send).not.toHaveBeenCalled();
});

it.each([200, 429, 503, "network"] as const)(
  "returns the same public status and cookie shape for provider outcome %s",
  async (status) => {
    const send = vi.spyOn(globalThis, "fetch");
    if (status === "network")
      send.mockRejectedValue(new Error("provider detail"));
    else
      send.mockResolvedValue(
        Response.json({ message: "provider detail" }, { status }),
      );
    const response = await POST(request(recipient));
    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ ok: true });
    expect(send).not.toHaveBeenCalled();
    await runScheduled();
    expect(send).toHaveBeenCalledTimes(1);
    expect(response.headers.getSetCookie()).toHaveLength(4);
    expect(
      response.headers
        .getSetCookie()
        .every(
          (cookie) =>
            cookie.includes("HttpOnly") && !cookie.includes("Max-Age=0"),
        ),
    ).toBe(true);
    expect(response.headers.get("Cache-Control")).toBe(
      "private, no-cache, no-store, must-revalidate, max-age=0",
    );
  },
);

it("keeps delivery off without both test-account variables and rejects invalid input or origin", async () => {
  const send = vi
    .spyOn(globalThis, "fetch")
    .mockRejectedValue(new Error("unexpected network"));
  vi.stubEnv("SIGS_DEV_RECOVERY_EMAIL_APPROVED", undefined);
  const disabled = await POST(request(recipient));
  expect(await disabled.json()).toEqual({ ok: true });
  expect(disabled.status).toBe(202);
  expect(disabled.headers.get("Set-Cookie")).toBeNull();
  expect((await POST(request("invalid"))).status).toBe(400);
  expect(
    (await POST(request(recipient, { Origin: "https://other.example" })))
      .status,
  ).toBe(403);
  expect(send).not.toHaveBeenCalled();
});

it("does not send recovery mail when the configured destination is not the synthetic account email", async () => {
  vi.stubEnv("SIGS_DEV_RECOVERY_TEST_EMAIL", "other@example.org");
  const send = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json({}));

  const response = await POST(request("other@example.org"));
  await runScheduled();

  expect(response.status).toBe(202);
  expect(await response.json()).toEqual({ ok: true });
  expect(response.headers.get("Set-Cookie")).toBeNull();
  expect(send).not.toHaveBeenCalled();
});

it("rejects recovery delivery on Production even when all DEV test flags are set", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL_ENV", "production");
  const send = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json({}));

  const response = await POST(
    request(recipient, {
      Origin: "https://amigosolidariosofc.vercel.app",
      Host: "amigosolidariosofc.vercel.app",
    }),
  );

  expect(response.status).toBe(403);
  expect(response.headers.get("Set-Cookie")).toBeNull();
  expect(send).not.toHaveBeenCalled();
  expect(scheduled).toHaveLength(0);
});

it.each([undefined, "not-a-uuid"])(
  "does not send recovery mail when the synthetic account allowlist is %s",
  async (userId) => {
    const send = vi.spyOn(globalThis, "fetch");
    vi.stubEnv("SIGS_DEV_AUTH_TEST_USER_ID", userId);

    const response = await POST(request(recipient));

    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("Set-Cookie")).toBeNull();
    await runScheduled();
    expect(send).not.toHaveBeenCalled();
  },
);
