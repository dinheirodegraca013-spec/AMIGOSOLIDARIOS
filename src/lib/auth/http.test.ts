import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  isAllowedAuthPost,
  isAllowedAuthSameOriginRead,
  readAuthJson,
} from "./http";

const endpoint = "http://127.0.0.1:3000/api/auth/sign-in";
const previewDeploymentHost =
  "amigosolidariosofc-1qdr2533a-dinheirodegraca013-specs-projects.vercel.app";
const stablePreviewHost =
  "amigosolidariosofc-dinheirodegraca013-specs-projects.vercel.app";

describe("isAllowedAuthPost", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", previewDeploymentHost);
  });

  afterEach(() => vi.unstubAllEnvs());

  it("accepts the stable staging alias when VERCEL_URL is the generated hostname", () => {
    const request = new NextRequest(
      `https://${stablePreviewHost}/api/auth/sign-in`,
      {
        method: "POST",
        headers: {
          Origin: `https://${stablePreviewHost}`,
          Host: stablePreviewHost,
          "Sec-Fetch-Site": "same-origin",
        },
      },
    );

    expect(isAllowedAuthPost(request)).toBe(true);
  });

  it("rejects an unconfigured alias even when it looks like the project domain", () => {
    const otherHost =
      "amigosolidariosofc-other-dinheirodegraca013-specs-projects.vercel.app";
    const request = new NextRequest(`https://${otherHost}/api/auth/sign-in`, {
      method: "POST",
      headers: {
        Origin: `https://${otherHost}`,
        Host: otherHost,
        "Sec-Fetch-Site": "same-origin",
      },
    });

    expect(isAllowedAuthPost(request)).toBe(false);
  });
});

describe("isAllowedAuthSameOriginRead", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", previewDeploymentHost);
  });

  afterEach(() => vi.unstubAllEnvs());

  const makeRequest = (
    origin: string,
    overrides: Record<string, string> = {},
  ) =>
    new NextRequest(`${origin}/api/auth/session`, {
      headers: {
        Host: new URL(origin).host,
        "Sec-Fetch-Site": "same-origin",
        Origin: origin,
        ...overrides,
      },
    });

  it("accepts a same-origin authenticated read", () => {
    expect(
      isAllowedAuthSameOriginRead(makeRequest(`https://${stablePreviewHost}`)),
    ).toBe(true);
  });

  it.each(["cross-site", "same-site", null])(
    "rejects Sec-Fetch-Site %s",
    (site) => {
      const headers = site
        ? { "Sec-Fetch-Site": site }
        : { "Sec-Fetch-Site": "" };
      const request = makeRequest(`https://${stablePreviewHost}`, headers);
      if (site === null) request.headers.delete("sec-fetch-site");
      expect(isAllowedAuthSameOriginRead(request)).toBe(false);
    },
  );

  it("rejects a divergent Origin header", () => {
    expect(
      isAllowedAuthSameOriginRead(
        makeRequest(`https://${stablePreviewHost}`, {
          Origin: "https://attacker.example",
        }),
      ),
    ).toBe(false);
  });

  it("rejects an unauthorized destination host", () => {
    const host =
      "amigosolidariosofc-other-dinheirodegraca013-specs-projects.vercel.app";
    expect(isAllowedAuthSameOriginRead(makeRequest(`https://${host}`))).toBe(
      false,
    );
  });

  it("rejects an incorrect Host header", () => {
    expect(
      isAllowedAuthSameOriginRead(
        makeRequest(`https://${stablePreviewHost}`, {
          Host: "attacker.example",
        }),
      ),
    ).toBe(false);
  });

  it("rejects invalid origin configuration", () => {
    vi.stubEnv("VERCEL_URL", "https://invalid host");
    expect(
      isAllowedAuthSameOriginRead(makeRequest(`https://${stablePreviewHost}`)),
    ).toBe(false);
  });

  it("accepts an absent Origin when fetch metadata and destination match", () => {
    const request = makeRequest(`https://${stablePreviewHost}`);
    request.headers.delete("origin");
    expect(isAllowedAuthSameOriginRead(request)).toBe(true);
  });
});

describe("readAuthJson", () => {
  it("parses valid JSON within the byte limit", async () => {
    const request = new Request(endpoint, {
      method: "POST",
      body: JSON.stringify({ email: "test@example.org" }),
    });

    await expect(readAuthJson(request)).resolves.toEqual({
      ok: true,
      value: { email: "test@example.org" },
    });
  });

  it("rejects an oversized body without a Content-Length header", async () => {
    const request = new Request(endpoint, {
      method: "POST",
      body: JSON.stringify({ value: "x".repeat(33 * 1024) }),
    });
    expect(request.headers.has("content-length")).toBe(false);

    await expect(readAuthJson(request)).resolves.toEqual({
      ok: false,
      status: 413,
    });
  });

  it("rejects a declared oversized body before parsing it", async () => {
    const request = new Request(endpoint, {
      method: "POST",
      headers: { "content-length": "9" },
      body: "{}",
    });

    await expect(readAuthJson(request, 8)).resolves.toEqual({
      ok: false,
      status: 413,
    });
  });

  it("stops streaming and cancels the body as soon as the byte limit is crossed", async () => {
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode("123456"));
        controller.enqueue(new TextEncoder().encode("789"));
      },
      cancel() {
        cancelled = true;
      },
    });
    const request = new Request(endpoint, {
      method: "POST",
      body: stream,
      duplex: "half",
    } as RequestInit & { duplex: "half" });

    await expect(readAuthJson(request, 8)).resolves.toEqual({
      ok: false,
      status: 413,
    });
    expect(cancelled).toBe(true);
  });

  it("bounds empty stream chunks instead of consuming them indefinitely", async () => {
    let pulls = 0;
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulls += 1;
        if (pulls > 100) controller.close();
        else controller.enqueue(new Uint8Array());
      },
      cancel() {
        cancelled = true;
      },
    });
    const request = new Request(endpoint, {
      method: "POST",
      body: stream,
      duplex: "half",
    } as RequestInit & { duplex: "half" });

    await expect(readAuthJson(request, 8)).resolves.toEqual({
      ok: false,
      status: 400,
    });
    expect(cancelled).toBe(true);
    expect(pulls).toBeLessThan(100);
  });

  it("rejects malformed JSON and invalid UTF-8", async () => {
    const malformed = new Request(endpoint, { method: "POST", body: "{" });
    const invalidUtf8 = new Request(endpoint, {
      method: "POST",
      body: new Uint8Array([0xff]),
    });

    await expect(readAuthJson(malformed)).resolves.toEqual({
      ok: false,
      status: 400,
    });
    await expect(readAuthJson(invalidUtf8)).resolves.toEqual({
      ok: false,
      status: 400,
    });
  });
});
