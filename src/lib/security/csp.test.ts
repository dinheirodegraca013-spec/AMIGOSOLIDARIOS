import { describe, expect, it } from "vitest";
import { buildCspHeader, getCspDeploymentTarget } from "./csp";

describe("buildCspHeader", () => {
  it("TC466 creates a nonce-based policy without unsafe inline scripts", () => {
    const policy = buildCspHeader("randomNonce123", "production");

    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain(
      "script-src 'self' 'nonce-randomNonce123' 'strict-dynamic'",
    );
    expect(policy).toContain("style-src 'self' 'nonce-randomNonce123'");
    expect(policy).not.toContain("'unsafe-inline'");
    expect(policy).not.toContain("'unsafe-eval'");
    expect(policy).toContain("connect-src 'self'");
    expect(policy).toContain("img-src 'self' blob: data:");
    expect(policy).toContain("font-src 'self' data:");
    expect(policy).toContain("media-src 'self'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("frame-src 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("form-action 'self'");
    expect(policy).toContain("upgrade-insecure-requests");
  });

  it("allows eval only in development for Next.js diagnostics", () => {
    const developmentPolicy = buildCspHeader("randomNonce123", "development");
    const productionPolicy = buildCspHeader("randomNonce123", "production");

    expect(developmentPolicy).toContain("'unsafe-eval'");
    expect(developmentPolicy).toContain("connect-src 'self' ws://127.0.0.1:*");
    expect(developmentPolicy).not.toContain("upgrade-insecure-requests");
    expect(productionPolicy).not.toContain("ws://127.0.0.1");
    expect(productionPolicy).not.toContain("'unsafe-eval'");
  });

  it("allows inline style attributes only in local development for Next.js DevTools", () => {
    const developmentPolicy = buildCspHeader("randomNonce123", "development");
    const previewPolicy = buildCspHeader("randomNonce123", "preview");
    const productionPolicy = buildCspHeader("randomNonce123", "production");

    expect(developmentPolicy).toContain("style-src-attr 'unsafe-inline'");
    expect(developmentPolicy).toContain(
      "style-src-elem 'self' 'unsafe-inline'",
    );
    expect(previewPolicy).not.toContain("style-src-attr");
    expect(previewPolicy).not.toContain("style-src-elem");
    expect(productionPolicy).not.toContain("style-src-attr");
    expect(productionPolicy).not.toContain("style-src-elem");
  });

  it("requires an explicit Vercel environment for production connections", () => {
    expect(getCspDeploymentTarget("development", "production")).toBe(
      "production",
    );
    expect(getCspDeploymentTarget("production", "preview")).toBe("preview");
    expect(getCspDeploymentTarget("production", "development")).toBe(
      "unclassified",
    );
    expect(getCspDeploymentTarget("development", undefined)).toBe(
      "development",
    );
    expect(getCspDeploymentTarget("production", undefined)).toBe(
      "unclassified",
    );
    expect(getCspDeploymentTarget("development", "custom-stage")).toBe(
      "unclassified",
    );
  });

  it("keeps an unclassified production-mode process on a strict CSP", () => {
    const policy = buildCspHeader(
      "randomNonce123",
      "unclassified",
      "https://production-project.supabase.co",
    );

    expect(policy).toContain("connect-src 'self'");
    expect(policy).not.toContain("production-project.supabase.co");
    expect(policy).not.toContain("'unsafe-eval'");
    expect(policy).not.toContain("ws://127.0.0.1");
    expect(policy).toContain("upgrade-insecure-requests");
  });

  it("adds only a valid Supabase HTTPS origin in development or preview", () => {
    const devPolicy = buildCspHeader(
      "randomNonce123",
      "development",
      "https://dev-project.supabase.co",
    );
    const previewPolicy = buildCspHeader(
      "randomNonce123",
      "preview",
      "https://dev-project.supabase.co",
    );
    const productionPolicy = buildCspHeader("randomNonce123", "production");
    const invalidPolicy = buildCspHeader(
      "randomNonce123",
      "preview",
      "https://dev-project.supabase.co/path",
    );

    expect(devPolicy).toContain(
      "connect-src 'self' https://dev-project.supabase.co ws://127.0.0.1:*",
    );
    expect(previewPolicy).toContain(
      "connect-src 'self' https://dev-project.supabase.co",
    );
    expect(previewPolicy).not.toContain("ws://127.0.0.1");
    expect(productionPolicy).toContain("connect-src 'self'");
    expect(productionPolicy).not.toContain("dev-project.supabase.co");
    expect(productionPolicy).not.toContain("'unsafe-eval'");
    expect(invalidPolicy).toContain("connect-src 'self'");
    expect(invalidPolicy).not.toContain("dev-project.supabase.co");
  });

  it("allows an approved production Supabase origin but rejects malformed origins", () => {
    const productionPolicy = buildCspHeader(
      "randomNonce123",
      "production",
      "https://production-project.supabase.co",
    );
    const invalidPolicy = buildCspHeader(
      "randomNonce123",
      "production",
      "https://production-project.supabase.co/path",
    );

    expect(productionPolicy).toContain(
      "connect-src 'self' https://production-project.supabase.co",
    );
    expect(invalidPolicy).toContain("connect-src 'self'");
    expect(invalidPolicy).not.toContain("production-project.supabase.co");
  });

  it("allows only the local Supabase loopback origin in development CSP", () => {
    const localOrigin = "http://127.0.0.1:31880";
    const developmentPolicy = buildCspHeader(
      "randomNonce123",
      "development",
      localOrigin,
    );
    const previewPolicy = buildCspHeader(
      "randomNonce123",
      "preview",
      localOrigin,
    );
    const productionPolicy = buildCspHeader(
      "randomNonce123",
      "production",
      localOrigin,
    );

    expect(developmentPolicy).toContain(
      "connect-src 'self' http://127.0.0.1:31880 ws://127.0.0.1:*",
    );
    expect(previewPolicy).not.toContain(localOrigin);
    expect(productionPolicy).not.toContain(localOrigin);
  });

  it("rejects noncanonical IPv4 loopback aliases in the development CSP", () => {
    for (const origin of [
      "http://127.1:31880",
      "http://2130706433:31880",
      "http://0x7f000001:31880",
      "http://0177.0.0.1:31880",
      "http://127.0.0.1:031880",
    ]) {
      const policy = buildCspHeader("randomNonce123", "development", origin);

      expect(policy).toContain("connect-src 'self' ws://127.0.0.1:*");
      expect(policy).not.toContain("connect-src 'self' http://127.0.0.1:31880");
    }
  });

  it.each([
    "http://dev-project.supabase.co",
    "https://user:password@dev-project.supabase.co",
    "https://dev-project.supabase.co:8443",
    "https://dev-project.supabase.co/path",
    "https://dev-project.supabase.co?query=1",
    "https://dev-project.supabase.co#fragment",
  ])("rejects non-origin Supabase CSP sources: %s", (origin) => {
    const policy = buildCspHeader("randomNonce123", "preview", origin);

    expect(policy).toContain("connect-src 'self'");
    expect(policy).not.toContain("dev-project.supabase.co");
  });
});
