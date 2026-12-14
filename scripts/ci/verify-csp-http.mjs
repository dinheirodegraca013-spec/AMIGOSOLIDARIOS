import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { hasOnlySelfConnectSource } from "./csp-http-assertions.mjs";

const hostname = "127.0.0.1";
const port = await reservePort();
const baseUrl = `http://${hostname}:${port}`;
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    hostname,
    "--port",
    String(port),
  ],
  {
    env: {
      ...process.env,
      NODE_ENV: "production",
      VERCEL_ENV: "production",
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
    },
    stdio: "ignore",
  },
);

try {
  await waitForServer();
  const responses = await Promise.all([
    fetch(`${baseUrl}/`, { signal: AbortSignal.timeout(10_000) }),
    fetch(`${baseUrl}/`, { signal: AbortSignal.timeout(10_000) }),
  ]);
  const pages = await Promise.all(responses.map(readAndValidatePage));
  const readiness = await fetch(`${baseUrl}/api/ready`, {
    signal: AbortSignal.timeout(10_000),
  });
  await readAndValidateReadiness(readiness);
  const callback = await fetch(`${baseUrl}/auth/callback`, {
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
  });
  const callbackBody = await callback.text();
  if (
    callback.status !== 303 ||
    callback.headers.get("location") !== "/" ||
    callback.headers.get("cache-control") !== "private, no-store" ||
    callback.headers.get("referrer-policy") !== "no-referrer" ||
    callback.headers.has("set-cookie") ||
    callbackBody !== ""
  ) {
    throw new Error(
      "Invalid auth callback must redirect without caching, referrer, cookies, or a body.",
    );
  }

  if (pages[0].nonce === pages[1].nonce) {
    throw new Error("CSP nonce did not change between HTTP responses.");
  }

  console.log(
    "Production HTTP smoke passed: headers, API readiness policy, and per-response script nonces verified.",
  );
} finally {
  server.kill();
}

async function reservePort() {
  const listener = createServer();
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, hostname, resolve);
  });
  const address = listener.address();
  if (!address || typeof address === "string") {
    listener.close();
    throw new Error("Could not reserve a local TCP port.");
  }
  await new Promise((resolve, reject) => {
    listener.close((error) => (error ? reject(error) : resolve()));
  });
  return address.port;
}

async function waitForServer() {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(
        "Next.js production server exited before becoming ready.",
      );
    }
    try {
      const response = await fetch(`${baseUrl}/`, {
        signal: AbortSignal.timeout(2_000),
      });
      await response.arrayBuffer();
      if (response.ok) return;
    } catch {
      // The server is still starting; retry until the deadline.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(
    "Next.js production server did not become ready within 30 seconds.",
  );
}

async function readAndValidatePage(response) {
  const body = await response.text();
  const csp = response.headers.get("content-security-policy") ?? "";
  const scriptSource = csp
    .split(";")
    .map((directive) => directive.trim())
    .find((directive) => directive.startsWith("script-src "));
  const nonce = scriptSource?.match(/'nonce-([^']+)'/)?.[1];

  if (response.status !== 200 || !body.includes('<html lang="pt-BR"')) {
    throw new Error(
      "The production home page did not return the expected Portuguese HTML.",
    );
  }
  if (
    response.headers.get("x-content-type-options") !== "nosniff" ||
    response.headers.get("x-frame-options") !== "DENY" ||
    response.headers.get("permissions-policy") !==
      "camera=(), geolocation=(), microphone=()" ||
    response.headers.get("referrer-policy") !==
      "strict-origin-when-cross-origin" ||
    response.headers.has("x-powered-by")
  ) {
    throw new Error("A required HTTP security header is missing or incorrect.");
  }
  if (
    !nonce ||
    scriptSource.includes("'unsafe-inline'") ||
    scriptSource.includes("'unsafe-eval'") ||
    !csp.includes("default-src 'self'") ||
    !csp.includes("object-src 'none'") ||
    !csp.includes("frame-src 'none'") ||
    !csp.includes("frame-ancestors 'none'") ||
    !csp.includes("base-uri 'self'") ||
    !csp.includes("form-action 'self'") ||
    !csp.includes("upgrade-insecure-requests")
  ) {
    throw new Error("Production CSP is missing a required directive or nonce.");
  }
  if (!hasOnlySelfConnectSource(csp)) {
    throw new Error(
      "Production CSP must restrict connect-src to the application origin.",
    );
  }

  const scriptTags = [...body.matchAll(/<script\b[^>]*>/g)].map(([tag]) => tag);
  if (
    scriptTags.length === 0 ||
    scriptTags.some((tag) => !tag.includes(`nonce="${nonce}"`))
  ) {
    throw new Error("Rendered script nonces do not match the CSP nonce.");
  }

  return { nonce };
}

async function readAndValidateReadiness(response) {
  const body = await response.json();
  const csp = response.headers.get("content-security-policy") ?? "";

  if (
    response.status !== 503 ||
    body.status !== "not_ready" ||
    body.service !== "sigs-web" ||
    Object.keys(body).sort().join(",") !== "service,status" ||
    response.headers.get("cache-control") !== "no-store"
  ) {
    throw new Error(
      "Readiness did not fail closed with the test configuration.",
    );
  }
  if (
    response.headers.get("x-content-type-options") !== "nosniff" ||
    response.headers.get("x-frame-options") !== "DENY" ||
    response.headers.get("permissions-policy") !==
      "camera=(), geolocation=(), microphone=()" ||
    response.headers.get("referrer-policy") !==
      "strict-origin-when-cross-origin" ||
    response.headers.has("x-powered-by") ||
    !csp.includes("default-src 'self'") ||
    !csp.includes("frame-ancestors 'none'") ||
    !hasOnlySelfConnectSource(csp)
  ) {
    throw new Error(
      "Readiness endpoint is missing required HTTP security headers.",
    );
  }
}
