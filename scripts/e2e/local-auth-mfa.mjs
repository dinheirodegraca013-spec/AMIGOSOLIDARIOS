import { spawn, spawnSync } from "node:child_process";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "@playwright/test";
import {
  createLocalAuthUser,
  isSafeLocalServiceUrl,
  parseSupabaseStatusOutput,
  removeLocalAuthUser,
  resolveLocalAuthConfig,
} from "./local-auth-runner-support.mjs";

const origin = process.env.SIGS_LOCAL_E2E_ORIGIN ?? "http://127.0.0.1:3000";
const apiUrl = process.env.SIGS_LOCAL_E2E_API_URL;
const publicKey = process.env.SIGS_LOCAL_E2E_PUBLIC_KEY;
const adminKey = process.env.SIGS_LOCAL_E2E_SERVICE_ROLE_KEY;
let mailpitUrl = process.env.SIGS_LOCAL_E2E_MAILPIT_URL;
const email = `sigs-e2e-${randomUUID()}@example.com`;
const password = `Aa9!${randomBytes(24).toString("hex")}`;
const requestTimeoutMs = 10_000;
const cleanupTimeoutMs = 3_000;
const cookies = new Map();
let userId;
let userCreationAttempted = false;
let server;
let stage = "configuration";
let runtimeApiUrl;
let runtimeAdminKey;
let expectedApiUrl;
let initialMailpitIds;

function assert(condition, failedAt = stage) {
  if (!condition)
    throw Object.assign(new Error("local E2E failed"), { failedAt });
}

function fetchWithTimeout(url, options = {}, timeoutMs = requestTimeoutMs) {
  return fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
}

function isCurrentTestEmail(message) {
  return message.To?.some(
    (recipient) => recipient.Address?.toLowerCase() === email.toLowerCase(),
  );
}

function readLocalEnv() {
  let status;
  if (process.platform === "win32") {
    const projectPath = spawnSync("wsl.exe", ["-e", "bash", "-lc", "pwd"], {
      encoding: "utf8",
      windowsHide: true,
      timeout: 30_000,
    });
    assert(projectPath.status === 0, "wsl-path");
    const workdir = projectPath.stdout.trim().replaceAll("'", "'\\''");
    status = spawnSync(
      "wsl.exe",
      [
        "-e",
        "bash",
        "-lc",
        `supabase stack status --env --workdir '${workdir}' 2>/dev/null`,
      ],
      {
        encoding: "utf8",
        windowsHide: true,
        maxBuffer: 1024 * 1024,
        timeout: 30_000,
      },
    );
  } else {
    status = spawnSync(
      "supabase",
      ["status", "--env", "--output-format", "text"],
      {
        cwd: process.cwd(),
        encoding: "utf8",
        maxBuffer: 1024 * 1024,
        timeout: 30_000,
      },
    );
  }
  assert(status.status === 0, "local-supabase-status");
  return parseSupabaseStatusOutput(status.stdout);
}

function absorbCookies(response) {
  for (const header of response.headers.getSetCookie()) {
    const pair = header.split(";", 1)[0];
    const separator = pair.indexOf("=");
    if (separator > 0) {
      cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
    }
  }
}

function cookieHeader() {
  return [...cookies].map(([name, value]) => `${name}=${value}`).join("; ");
}

function readSupabaseSessionCookie() {
  const groups = new Map();
  for (const [name, value] of cookies) {
    const match = /^(.*-auth-token)(?:\.(\d+))?$/.exec(name);
    if (!match) continue;
    const group = groups.get(match[1]) ?? [];
    group.push({
      name,
      value,
      index: match[2] === undefined ? -1 : Number(match[2]),
    });
    groups.set(match[1], group);
  }

  for (const [name, entries] of groups) {
    const base = entries.find((entry) => entry.index === -1);
    const value = base
      ? base.value
      : entries
          .sort((left, right) => left.index - right.index)
          .map((entry) => entry.value)
          .join("");
    try {
      const decoded = decodeURIComponent(value);
      if (!decoded.startsWith("base64-")) continue;
      const session = JSON.parse(
        Buffer.from(decoded.slice("base64-".length), "base64url").toString(
          "utf8",
        ),
      );
      if (
        typeof session?.access_token === "string" &&
        typeof session?.refresh_token === "string" &&
        typeof session?.expires_at === "number"
      ) {
        return { name, session };
      }
    } catch {
      // Ignore unrelated or incomplete Supabase cookie entries.
    }
  }
  return undefined;
}

function writeSupabaseSessionCookie(name, session) {
  for (const cookieName of cookies.keys()) {
    if (cookieName === name || cookieName.startsWith(`${name}.`)) {
      cookies.delete(cookieName);
    }
  }
  const value = `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`;
  const encodedLength = encodeURIComponent(value).length;
  if (encodedLength <= 3_180) {
    cookies.set(name, value);
    return;
  }
  for (
    let offset = 0, index = 0;
    offset < value.length;
    offset += 3_180, index += 1
  ) {
    cookies.set(`${name}.${index}`, value.slice(offset, offset + 3_180));
  }
}

function totp(secret) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let buffer = 0;
  let bits = 0;
  const decoded = [];
  for (const character of secret.toUpperCase().replace(/=+$/, "")) {
    const value = alphabet.indexOf(character);
    assert(value >= 0, "totp-secret");
    buffer = (buffer << 5) | value;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      decoded.push((buffer >> bits) & 255);
      buffer &= (1 << bits) - 1;
    }
  }
  const counter = BigInt(Math.floor(Date.now() / 30_000));
  const counterBytes = Buffer.alloc(8);
  counterBytes.writeBigUInt64BE(counter);
  const digest = createHmac("sha1", Buffer.from(decoded))
    .update(counterBytes)
    .digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, "0");
}

async function authRequest(
  path,
  {
    method = "GET",
    body,
    withSession = true,
    redirect = "follow",
    withOrigin = true,
  } = {},
) {
  const headers = withOrigin ? { origin } : {};
  if (withSession && cookieHeader()) headers.cookie = cookieHeader();
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetchWithTimeout(`${origin}${path}`, {
    method,
    redirect,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  absorbCookies(response);
  return response;
}

async function waitForServer() {
  for (
    let attempt = 0;
    attempt < 120 && server.exitCode === null;
    attempt += 1
  ) {
    try {
      if (
        (
          await fetchWithTimeout(
            `${origin}/api/health`,
            {},
            Math.min(requestTimeoutMs, 2_000),
          )
        ).status === 200
      )
        return;
    } catch {
      // The dev server is still starting.
    }
    await delay(500);
  }
  assert(false, "server-health");
}

async function assertPortFree() {
  const serverProbe = createServer();
  await new Promise((resolve, reject) => {
    serverProbe.once("error", reject);
    serverProbe.listen(
      Number(new URL(origin).port),
      new URL(origin).hostname,
      resolve,
    );
  });
  await new Promise((resolve) => serverProbe.close(resolve));
}

async function mailpitMessageIds() {
  const response = await fetchWithTimeout(`${mailpitUrl}/api/v1/messages`);
  assert(response.ok, "mailpit-list");
  const body = await response.json();
  return new Set(body.messages.map((message) => message.ID));
}

async function waitForRecoveryLink(previousIds) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const response = await fetchWithTimeout(`${mailpitUrl}/api/v1/messages`);
    assert(response.ok, "mailpit-list");
    const body = await response.json();
    const message = body.messages.find(
      (candidate) =>
        !previousIds.has(candidate.ID) && isCurrentTestEmail(candidate),
    );
    if (message) {
      const detailResponse = await fetchWithTimeout(
        `${mailpitUrl}/api/v1/message/${message.ID}`,
      );
      assert(detailResponse.ok, "mailpit-message");
      const detail = await detailResponse.json();
      const content = `${detail.Text ?? ""}\n${detail.HTML ?? ""}`.replace(
        /&amp;/g,
        "&",
      );
      const link = content.match(
        /https?:\/\/127\.0\.0\.1:\d{5}\/auth\/v1\/verify\?[^\s"'<>]+/,
      )?.[0];
      assert(link, "mailpit-recovery-link");
      return link;
    }
    await delay(250);
  }
  assert(false, "mailpit-recovery-timeout");
}

async function removeUser() {
  return removeLocalAuthUser({
    apiUrl: runtimeApiUrl,
    expectedApiUrl,
    adminKey: runtimeAdminKey,
    userId,
    email,
    creationAttempted: userCreationAttempted,
    requestTimeoutMs: cleanupTimeoutMs,
  });
}

async function verifyBrowserAuthJourney() {
  let browser;
  let page;
  try {
    // Compile the Next.js development page before Chromium starts; otherwise
    // the first HMR update can destroy an in-flight CSP probe evaluation.
    const warmup = await fetchWithTimeout(origin);
    assert(warmup.status === 200, "browser-warmup");
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    page = await context.newPage();
    let blockedRequestObserved = false;
    page.on("request", (request) => {
      if (new URL(request.url()).hostname === "sigs-csp-probe.invalid")
        blockedRequestObserved = true;
    });

    stage = "browser-csp";
    const home = await page.goto(origin, { waitUntil: "domcontentloaded" });
    assert(home?.status() === 200);
    await page
      .getByRole("heading", { name: "Entre na sua conta" })
      .waitFor({ state: "visible" });
    const policy = home.headers()["content-security-policy"] ?? "";
    assert(policy.includes("connect-src 'self'"), "browser-csp-header");
    const cspNonce = (value) => value.match(/'nonce-([^']+)'/)?.[1];
    const htmlNonce = (value) => value.match(/\bnonce="([^"]+)"/)?.[1];
    assert(
      htmlNonce(await home.text()) === cspNonce(policy),
      "browser-csp-home-html-nonce",
    );
    const observedNonces = new Set([cspNonce(policy)].filter(Boolean));

    stage = "browser-anonymous-private-routes";
    for (const path of ["/workspace", "/mfa", "/update-password"]) {
      const rawResponse = await fetchWithTimeout(`${origin}${path}`, {
        redirect: "manual",
      });
      const rawHeaders = rawResponse.headers;
      assert(
        rawResponse.status === 307,
        `anonymous-wire-status-${path}:${rawResponse.status}`,
      );
      assert(
        rawHeaders.get("cache-control")?.includes("no-store"),
        `anonymous-wire-no-store-${path}`,
      );
      const rawDestination = new URL(rawHeaders.get("location") ?? "", origin);
      assert(
        rawDestination.origin === origin && rawDestination.pathname === "/",
        `anonymous-wire-redirect-target-${path}`,
      );
      const rawNonce = cspNonce(
        rawHeaders.get("content-security-policy") ?? "",
      );
      assert(rawNonce, `anonymous-wire-csp-nonce-${path}`);
      assert(
        !observedNonces.has(rawNonce),
        `anonymous-wire-csp-fresh-nonce-${path}`,
      );
      observedNonces.add(rawNonce);
      const rawBody = await rawResponse.text();
      assert(
        !rawBody.includes("Conta autenticada") &&
          !rawBody.includes(
            "Status: acesso institucional ainda não concedido.",
          ),
        `anonymous-wire-no-private-content-${path}`,
      );

      const responsePromise = page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname === path &&
          response.request().isNavigationRequest(),
      );
      await page.goto(`${origin}${path}`, { waitUntil: "domcontentloaded" });
      const response = await responsePromise;
      assert(response, `browser-anonymous-response-${path}`);
      const headers = response.headers();
      assert(
        response.status() === 307,
        `browser-anonymous-status-${path}:${response.status()}`,
      );
      assert(
        headers["cache-control"]?.includes("no-store"),
        `browser-anonymous-no-store-${path}:${response.status()}:${headers["cache-control"] ?? "missing"}`,
      );
      const destination = new URL(headers.location ?? "", origin);
      assert(
        destination.origin === origin && destination.pathname === "/",
        `browser-anonymous-redirect-target-${path}`,
      );
      const responseCsp = headers["content-security-policy"] ?? "";
      const nonce = cspNonce(responseCsp);
      assert(nonce, `browser-csp-header-nonce-${path}`);
      assert(!observedNonces.has(nonce), `browser-csp-fresh-nonce-${path}`);
      observedNonces.add(nonce);
      await page.waitForURL(
        (url) => url.origin === origin && url.pathname === "/",
      );
      assert(
        await page
          .getByRole("heading", { name: "Entre na sua conta" })
          .isVisible(),
        `browser-anonymous-login-visible-${path}`,
      );
      assert(
        (await page
          .getByRole("heading", { name: "Conta autenticada" })
          .count()) === 0,
        `browser-anonymous-no-private-content-${path}`,
      );
    }
    result.browserAnonymousPrivateRoutes = true;

    const sameOriginStatus = await page.evaluate(async () => {
      const response = await fetch("/api/health", { cache: "no-store" });
      return response.status;
    });
    assert(sameOriginStatus === 200, "browser-csp-same-origin");
    const blocked = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const timeout = setTimeout(() => resolve(false), 2_000);
          const listener = (event) => {
            if (
              event.violatedDirective.startsWith("connect-src") &&
              event.blockedURI.startsWith("https://sigs-csp-probe.invalid")
            ) {
              clearTimeout(timeout);
              document.removeEventListener("securitypolicyviolation", listener);
              resolve(true);
            }
          };
          document.addEventListener("securitypolicyviolation", listener);
          void fetch("https://sigs-csp-probe.invalid/probe").catch(() => {});
        }),
    );
    assert(blocked === true && !blockedRequestObserved, "browser-csp-blocked");

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileControlsVisible =
      (await page.getByLabel("E-mail institucional").isVisible()) &&
      (await page
        .getByRole("button", { name: "Entrar", exact: true })
        .isVisible());
    const mobileHasNoHorizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= window.innerWidth &&
        document.body.scrollWidth <= window.innerWidth,
    );
    result.browserMobileLayout =
      mobileControlsVisible && mobileHasNoHorizontalOverflow;
    assert(result.browserMobileLayout, "browser-mobile-layout");
    await page.setViewportSize({ width: 1280, height: 900 });

    stage = "browser-sign-in";
    await page.getByLabel("E-mail institucional").fill(email);
    stage = "browser-sign-in-password";
    const passwordField = page.getByRole("textbox", { name: "Senha" });
    await passwordField.fill(password);
    result.browserPasswordFieldFilled =
      (await passwordField.inputValue()).length > 0;
    assert(result.browserPasswordFieldFilled, "browser-password-filled");
    stage = "browser-sign-in-submit";
    const signInResponsePromise = page.waitForResponse((response) => {
      const request = response.request();
      return (
        request.method() === "POST" &&
        new URL(response.url()).pathname === "/api/auth/sign-in"
      );
    });
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    const signInResponse = await signInResponsePromise;
    result.browserSignIn = signInResponse.status();
    assert(signInResponse.status() === 200, "browser-sign-in-response");
    await page.waitForURL(
      (url) => url.origin === origin && url.pathname === "/workspace",
    );
    await page
      .getByRole("heading", { name: "Seu acesso ao sistema" })
      .waitFor();

    stage = "browser-server-action-logout";
    const actionResponsePromise = page.waitForResponse((response) => {
      return (
        response.request().method() === "POST" &&
        new URL(response.url()).pathname === "/workspace"
      );
    });
    await page.getByRole("button", { name: "Sair", exact: true }).click();
    const actionResponse = await actionResponsePromise;
    assert(actionResponse.ok(), "browser-server-action-response");
    await page.waitForURL(
      (url) => url.origin === origin && url.pathname === "/",
    );
    const remainingSessionCookies = (await context.cookies(origin)).filter(
      (cookie) => cookie.name.includes("-auth-token"),
    );
    assert(
      remainingSessionCookies.length === 0,
      "browser-action-clears-session",
    );
    result.browserServerActionLogout = actionResponse.status();
    result.browserSessionCleared = true;

    stage = "browser-mfa-sign-in";
    await page.getByLabel("E-mail institucional").fill(email);
    await page.getByRole("textbox", { name: "Senha" }).fill(password);
    const mfaSignInResponsePromise = page.waitForResponse((response) => {
      return (
        response.request().method() === "POST" &&
        new URL(response.url()).pathname === "/api/auth/sign-in"
      );
    });
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    const mfaSignInResponse = await mfaSignInResponsePromise;
    assert(mfaSignInResponse.status() === 200, "browser-mfa-sign-in-response");
    await page.waitForURL(
      (url) => url.origin === origin && url.pathname === "/workspace",
    );

    stage = "browser-mfa-cancel-enrollment";
    await page.goto(`${origin}/mfa`, { waitUntil: "domcontentloaded" });
    await page
      .getByRole("heading", { name: "Autenticação em duas etapas" })
      .waitFor({ state: "visible" });
    const mfaEnrollmentResponsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/api/auth/mfa/enroll" &&
        response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Configurar ou confirmar" }).click();
    const enrollmentResponse = await mfaEnrollmentResponsePromise;
    assert(enrollmentResponse.status() === 200, "browser-mfa-enroll-response");
    const enrollmentBody = await enrollmentResponse.json();
    assert(
      typeof enrollmentBody.factorId === "string",
      "browser-mfa-enroll-factor-id",
    );
    const mfaCancelResponsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/api/auth/mfa/unenroll" &&
        response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Cancelar configuração" }).click();
    const cancelResponse = await mfaCancelResponsePromise;
    assert(cancelResponse.status() === 200, "browser-mfa-cancel-response");
    await page
      .getByRole("status")
      .getByText("Configuração cancelada.")
      .waitFor({ state: "visible" });
    const canceledFactorProbe = await page.evaluate(async (factorId) => {
      const response = await fetch("/api/auth/mfa/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ factorId, code: "000000" }),
      });
      return response.status;
    }, enrollmentBody.factorId);
    assert(canceledFactorProbe === 403, "browser-mfa-canceled-factor-absent");
    stage = "browser-m05-aal2-denial";
    const m05WriteRequests = [];
    const trackM05Writes = (request) => {
      const pathname = new URL(request.url()).pathname;
      if (
        pathname.startsWith("/api/units/") &&
        pathname.endsWith("/reception") &&
        request.method() !== "GET"
      ) {
        m05WriteRequests.push(request.method());
      }
    };
    page.on("request", trackM05Writes);
    const m05GuardProbe = await page.evaluate(async (unitId) => {
      const response = await fetch(`/api/units/${unitId}/reception`, {
        credentials: "same-origin",
      });
      return response.status;
    }, randomUUID());
    const m05WriteProbe = await page.evaluate(
      async ({ unitId, beneficiaryId }) => {
        const response = await fetch(`/api/units/${unitId}/reception`, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ beneficiaryId }),
        });
        return response.status;
      },
      { unitId: randomUUID(), beneficiaryId: randomUUID() },
    );
    page.off("request", trackM05Writes);
    assert(m05GuardProbe === 403, "browser-m05-aal2-required");
    assert(m05WriteProbe === 403, "browser-m05-write-aal2-required");
    assert(
      m05WriteRequests.length === 1 && m05WriteRequests[0] === "POST",
      "browser-m05-no-write-without-aal2",
    );
    result.browserM05Aal2Denied = m05GuardProbe;
    result.browserM05WriteAal2Denied = m05WriteProbe;
    result.browserM05DeniedWrites = m05WriteRequests.length;
    result.browserMfaCancel = cancelResponse.status();
    result.browserMfaCanceledFactorRejected = canceledFactorProbe;
    result.browserSignIn = signInResponse.status();
    result.browserCspBlocked = true;
  } catch (error) {
    if (typeof error?.message === "string") {
      result.browserFailureDiagnostic = error.message
        .replaceAll(password, "[redacted]")
        .replaceAll(email, "[test-email]")
        .slice(0, 500);
    }
    if (page) {
      result.browserFailureUrl = page.url();
      result.browserFailureNotice = await page
        .locator('[role="status"]')
        .textContent()
        .catch(() => "");
      const screenshotPath = join(
        tmpdir(),
        `sigs-local-auth-${randomUUID()}.png`,
      );
      try {
        await page.screenshot({ path: screenshotPath, fullPage: true });
        error.screenshotPath = screenshotPath;
      } catch {
        // Keep the original browser assertion as the failure evidence.
      }
    }
    throw error;
  } finally {
    await browser?.close();
  }
}

const result = {};
try {
  const parsedOrigin = new URL(origin);
  assert(
    parsedOrigin.protocol === "http:" &&
      parsedOrigin.hostname === "127.0.0.1" &&
      parsedOrigin.port === "3000" &&
      parsedOrigin.username === "" &&
      parsedOrigin.password === "" &&
      parsedOrigin.pathname === "/" &&
      parsedOrigin.search === "" &&
      parsedOrigin.hash === "",
    "local-origin-guard",
  );
  if (apiUrl) assert(isSafeLocalServiceUrl(apiUrl), "local-only-guard");
  if (mailpitUrl)
    assert(isSafeLocalServiceUrl(mailpitUrl), "mailpit-local-only-guard");

  stage = "local-supabase-status";
  const local = readLocalEnv();
  const localAuthConfig = resolveLocalAuthConfig(
    { apiUrl, mailpitUrl, publicKey, adminKey },
    local,
  );
  const {
    apiUrl: resolvedApiUrl,
    mailpitUrl: resolvedMailpitUrl,
    publicKey: resolvedPublicKey,
    adminKey: resolvedAdminKey,
  } = localAuthConfig;
  mailpitUrl = resolvedMailpitUrl;
  expectedApiUrl = localAuthConfig.apiUrl;
  runtimeApiUrl = resolvedApiUrl;
  runtimeAdminKey = resolvedAdminKey;
  const parsedApiUrl = new URL(resolvedApiUrl);
  stage = "port-check";
  await assertPortFree();

  stage = "create-user";
  userCreationAttempted = true;
  const created = await createLocalAuthUser({
    apiUrl: resolvedApiUrl,
    status: local,
    adminKey: resolvedAdminKey,
    email,
    password,
    requestTimeoutMs,
  });
  result.createUser = created.status;
  assert(created.ok);
  userId = (await created.json()).id;
  assert(typeof userId === "string");

  const environment = {
    ...process.env,
    NODE_ENV: "development",
    NEXT_PUBLIC_SUPABASE_URL: resolvedApiUrl,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: resolvedPublicKey,
    NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST: parsedApiUrl.hostname,
    SIGS_DEV_AUTH_TEST_USER_ID: userId,
    SIGS_DEV_AUTH_TEST_USER_EMAIL: email,
    SIGS_DEV_RECOVERY_EMAIL_APPROVED: "true",
    SIGS_DEV_RECOVERY_TEST_EMAIL: email,
    SIGS_DEV_RECOVERY_SIGNING_KEY: randomBytes(32).toString("base64url"),
    PORT: new URL(origin).port,
  };
  delete environment.VERCEL_ENV;
  delete environment.SIGS_LOCAL_E2E_SERVICE_ROLE_KEY;
  server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "dev",
      "--hostname",
      new URL(origin).hostname,
      "--port",
      new URL(origin).port,
    ],
    {
      cwd: process.cwd(),
      env: environment,
      stdio: "ignore",
      windowsHide: true,
    },
  );

  stage = "server-health";
  await waitForServer();
  stage = "browser-auth-csp-action";
  await verifyBrowserAuthJourney();
  stage = "sign-in";
  const signIn = await authRequest("/api/auth/sign-in", {
    method: "POST",
    withSession: false,
    body: { email, password },
  });
  result.signIn = signIn.status;
  assert(signIn.status === 200 && cookies.size > 0);

  stage = "session-refresh-proxy-rsc";
  const expiredSession = readSupabaseSessionCookie();
  assert(expiredSession, "session-refresh-cookie-found");
  const previousAccessToken = expiredSession.session.access_token;
  writeSupabaseSessionCookie(expiredSession.name, {
    ...expiredSession.session,
    expires_at: 1,
  });
  const forcedExpiredSession = readSupabaseSessionCookie();
  assert(
    forcedExpiredSession?.session.expires_at === 1,
    "session-cookie-expired",
  );
  const refreshedWorkspace = await authRequest("/workspace");
  result.proxyRscRefresh = refreshedWorkspace.status;
  result.proxyRscCacheControl = refreshedWorkspace.headers.get("cache-control");
  result.proxyRscExpires = refreshedWorkspace.headers.get("expires");
  result.proxyRscPragma = refreshedWorkspace.headers.get("pragma");
  assert(result.proxyRscExpires === "0", "proxy-rsc-expires");
  assert(result.proxyRscPragma === "no-cache", "proxy-rsc-pragma");
  const refreshedSetCookies = refreshedWorkspace.headers.getSetCookie();
  const refreshedSession = readSupabaseSessionCookie();
  result.proxyRscSetCookie = refreshedSetCookies.some(
    (header) =>
      header.startsWith(`${expiredSession.name}=`) ||
      header.startsWith(`${expiredSession.name}.`),
  );
  result.proxyRscExpiryRenewed =
    refreshedSession?.session.expires_at > Math.floor(Date.now() / 1_000);
  result.proxyRscAccessTokenChanged =
    refreshedSession?.session.access_token !== previousAccessToken;
  assert(
    refreshedWorkspace.status === 200 &&
      result.proxyRscCacheControl?.includes("no-store") &&
      result.proxyRscSetCookie &&
      result.proxyRscExpiryRenewed &&
      result.proxyRscAccessTokenChanged,
    "session-refresh-proxy-rsc-assertions",
  );

  stage = "session-refresh-route-handler";
  const expiredHandlerSession = readSupabaseSessionCookie();
  assert(expiredHandlerSession, "handler-refresh-cookie-found");
  const previousHandlerAccessToken = expiredHandlerSession.session.access_token;
  writeSupabaseSessionCookie(expiredHandlerSession.name, {
    ...expiredHandlerSession.session,
    expires_at: 1,
  });

  stage = "enroll";
  const enrollment = await authRequest("/api/auth/mfa/enroll", {
    method: "POST",
  });
  result.enroll = enrollment.status;
  result.routeHandlerRefresh = enrollment.status;
  result.routeHandlerCacheControl = enrollment.headers.get("cache-control");
  result.routeHandlerExpires = enrollment.headers.get("expires");
  result.routeHandlerPragma = enrollment.headers.get("pragma");
  assert(result.routeHandlerExpires === "0", "route-handler-expires");
  assert(result.routeHandlerPragma === "no-cache", "route-handler-pragma");
  const handlerRefreshCookies = enrollment.headers.getSetCookie();
  const refreshedHandlerSession = readSupabaseSessionCookie();
  result.routeHandlerSetCookie = handlerRefreshCookies.some(
    (header) =>
      header.startsWith(`${expiredHandlerSession.name}=`) ||
      header.startsWith(`${expiredHandlerSession.name}.`),
  );
  result.routeHandlerExpiryRenewed =
    refreshedHandlerSession?.session.expires_at >
    Math.floor(Date.now() / 1_000);
  result.routeHandlerAccessTokenChanged =
    refreshedHandlerSession?.session.access_token !==
    previousHandlerAccessToken;
  assert(
    enrollment.status === 200 &&
      result.routeHandlerCacheControl?.includes("no-store") &&
      result.routeHandlerSetCookie &&
      result.routeHandlerExpiryRenewed &&
      result.routeHandlerAccessTokenChanged,
    "session-refresh-route-handler-assertions",
  );
  assert(enrollment.status === 200);
  const enrollmentBody = await enrollment.json();
  assert(
    typeof enrollmentBody.factorId === "string" &&
      typeof enrollmentBody.secret === "string",
  );

  stage = "verify";
  await delay(30_100 - (Date.now() % 30_000));
  const verification = await authRequest("/api/auth/mfa/challenge", {
    method: "POST",
    body: {
      factorId: enrollmentBody.factorId,
      code: totp(enrollmentBody.secret),
    },
  });
  result.verifyTotp = verification.status;
  assert(verification.status === 200);

  stage = "verified-mfa-unenroll-rejected";
  const verifiedFactorRemoval = await authRequest("/api/auth/mfa/unenroll", {
    method: "POST",
    body: { factorId: enrollmentBody.factorId },
  });
  result.verifiedFactorRemoval = verifiedFactorRemoval.status;
  assert(verifiedFactorRemoval.status === 409);

  stage = "sign-out";
  const signOut = await authRequest("/api/auth/sign-out", { method: "POST" });
  result.signOut = signOut.status;
  assert(signOut.status === 200);

  stage = "recovery-request";
  initialMailpitIds = await mailpitMessageIds();
  const recoveryRequest = await authRequest("/api/auth/recover", {
    method: "POST",
    withSession: false,
    body: { email },
  });
  result.recoveryRequest = recoveryRequest.status;
  assert(recoveryRequest.status === 202);

  stage = "recovery-email";
  const recoveryLink = await waitForRecoveryLink(initialMailpitIds);
  const verifiedLink = await fetchWithTimeout(recoveryLink, {
    redirect: "manual",
  });
  assert(verifiedLink.status >= 300 && verifiedLink.status < 400);
  const callback = verifiedLink.headers.get("location");
  assert(callback, "recovery-verify-redirect");
  const callbackUrl = new URL(callback);
  assert(
    callbackUrl.origin === origin && callbackUrl.pathname === "/auth/callback",
    "recovery-callback-origin",
  );

  stage = "recovery-callback";
  const callbackResponse = await authRequest(
    `${callbackUrl.pathname}${callbackUrl.search}`,
    { redirect: "manual" },
  );
  result.recoveryCallback = callbackResponse.status;
  result.recoverySessionIssued =
    cookies.get("sigs-recovery-session")?.length > 0;
  assert(
    callbackResponse.status === 303 &&
      callbackResponse.headers.get("location") === "/update-password",
  );

  stage = "recovery-mfa-challenge";
  const recoveryStatus = await authRequest("/api/auth/recovery/mfa/status", {
    withOrigin: false,
  });
  assert(recoveryStatus.status === 200, "recovery-mfa-status");
  const recoveryStatusBody = await recoveryStatus.json();
  assert(
    recoveryStatusBody.ok === true &&
      recoveryStatusBody.mfaFactors.some(
        (factor) => factor.id === enrollmentBody.factorId,
      ),
    "recovery-mfa-factor",
  );
  await delay(30_100 - (Date.now() % 30_000));
  const recoveryMfa = await authRequest("/api/auth/recovery/mfa/challenge", {
    method: "POST",
    body: {
      factorId: enrollmentBody.factorId,
      code: totp(enrollmentBody.secret),
    },
  });
  result.recoveryMfaChallenge = recoveryMfa.status;
  assert(recoveryMfa.status === 200);

  stage = "recovery-password-update";
  const replacementPassword = `Bb7!${randomBytes(24).toString("hex")}`;
  const passwordUpdate = await authRequest("/api/auth/update-password", {
    method: "POST",
    body: { password: replacementPassword },
  });
  result.passwordUpdate = passwordUpdate.status;
  assert(passwordUpdate.status === 200);

  stage = "recovery-sign-in";
  cookies.clear();
  const oldPasswordSignIn = await authRequest("/api/auth/sign-in", {
    method: "POST",
    withSession: false,
    body: { email, password },
  });
  result.oldPasswordRejected = oldPasswordSignIn.status;
  assert(oldPasswordSignIn.status === 401);
  const recoveredSignIn = await authRequest("/api/auth/sign-in", {
    method: "POST",
    withSession: false,
    body: { email, password: replacementPassword },
  });
  result.recoveredSignIn = recoveredSignIn.status;
  assert(recoveredSignIn.status === 200);
  const finalSignOut = await authRequest("/api/auth/sign-out", {
    method: "POST",
  });
  result.finalSignOut = finalSignOut.status;
  assert(finalSignOut.status === 200);
  result.routeSignOutExpires = finalSignOut.headers.get("expires");
  result.routeSignOutPragma = finalSignOut.headers.get("pragma");
  result.routeSignOutCacheControl = finalSignOut.headers.get("cache-control");
  assert(result.routeSignOutExpires === "0", "route-sign-out-expires");
  assert(result.routeSignOutPragma === "no-cache", "route-sign-out-pragma");
  assert(
    result.routeSignOutCacheControl?.includes("private") &&
      result.routeSignOutCacheControl.includes("no-store"),
    "route-sign-out-cache-control",
  );
  result.status = "PASS";
} catch (error) {
  result.status = "FAIL";
  result.stage = error?.failedAt ?? stage;
  if (typeof error?.status === "number") result.httpStatus = error.status;
  if (typeof error?.screenshotPath === "string")
    result.browserFailureScreenshot = error.screenshotPath;
} finally {
  if (server && server.exitCode === null) {
    server.kill();
    await Promise.race([
      new Promise((resolve) => server.once("exit", resolve)),
      delay(3_000),
    ]);
    if (server.exitCode === null) server.kill("SIGKILL");
  }
  try {
    result.cleanup = await removeUser();
    if (![200, 204].includes(result.cleanup)) result.status = "FAIL";
  } catch {
    result.cleanup = "ERROR";
    result.status = "FAIL";
  }
  if (!(initialMailpitIds instanceof Set)) {
    result.mailpitCleanup = "SKIPPED";
  } else {
    try {
      const messagesResponse = await fetchWithTimeout(
        `${mailpitUrl}/api/v1/messages`,
        {},
        cleanupTimeoutMs,
      );
      assert(messagesResponse.ok, "mailpit-cleanup-list");
      const messages = await messagesResponse.json();
      const ids = messages.messages
        .filter(
          (message) =>
            !initialMailpitIds.has(message.ID) && isCurrentTestEmail(message),
        )
        .map((message) => message.ID);
      if (ids.length > 0) {
        const cleared = await fetchWithTimeout(
          `${mailpitUrl}/api/v1/messages`,
          {
            method: "DELETE",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ IDs: ids }),
          },
          cleanupTimeoutMs,
        );
        result.mailpitCleanup = cleared.status;
        if (!cleared.ok) result.status = "FAIL";
      } else {
        result.mailpitCleanup = 200;
      }
    } catch {
      result.mailpitCleanup = "ERROR";
      result.status = "FAIL";
    }
  }
  console.log(JSON.stringify(result));
}

if (result.status !== "PASS") process.exitCode = 1;

