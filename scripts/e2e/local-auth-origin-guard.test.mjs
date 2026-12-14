import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createServer as createHttpServer } from "node:http";
import { createServer } from "node:net";
import { test } from "node:test";
import {
  createLocalAuthUser,
  isSafeLocalServiceUrl,
  localServiceUrlMatchesStatus,
  parseSupabaseStatusOutput,
  removeLocalAuthUser,
  resolveLocalAuthConfig,
} from "./local-auth-runner-support.mjs";

test("local service endpoint guards reject unsafe URL components", () => {
  for (const value of [
    "https://127.0.0.1:26000",
    "http://user:secret@127.0.0.1:26000",
    "http://127.0.0.1:26000/api",
    "http://127.0.0.1:26000/?token=x",
    "http://127.0.0.1:26000/#fragment",
    "http://192.0.2.1:26000",
    "http://127.0.0.1:19999",
  ]) {
    assert.equal(isSafeLocalServiceUrl(value), false, value);
  }
  assert.equal(isSafeLocalServiceUrl("http://127.0.0.1:26171"), true);
});

test("local service URLs must match the stack status port and loopback host", () => {
  assert.equal(
    localServiceUrlMatchesStatus(
      "http://localhost:26171",
      "http://127.0.0.1:26171",
    ),
    true,
  );
  assert.equal(
    localServiceUrlMatchesStatus(
      "http://127.0.0.1:20001",
      "http://127.0.0.1:26171",
    ),
    false,
  );
  assert.equal(
    localServiceUrlMatchesStatus(
      "http://192.0.2.1:26171",
      "http://127.0.0.1:26171",
    ),
    false,
  );
});

test("local Auth user creation uses only the active stack and admin headers", async () => {
  const email = "sigs-e2e-create@example.com";
  let received;
  const authServer = createHttpServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    received = {
      method: request.method,
      url: request.url,
      apiKey: request.headers.apikey,
      authorization: request.headers.authorization,
      contentType: request.headers["content-type"],
      body: JSON.parse(Buffer.concat(chunks).toString("utf8")),
    };
    response.writeHead(201, { "content-type": "application/json" });
    response.end(JSON.stringify({ id: "synthetic-user-id" }));
  });
  const apiPort = await listenInLocalApiRange(authServer);
  const apiUrl = `http://127.0.0.1:${apiPort}`;
  const status = {
    apiUrl,
    mailpitUrl: "http://127.0.0.1:26299",
    publicKey: "local-test-publishable-key",
    adminKey: "local-test-admin-key",
  };

  try {
    const response = await createLocalAuthUser({
      apiUrl,
      status,
      adminKey: "local-test-admin-key",
      email,
      password: "synthetic-test-password",
    });

    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { id: "synthetic-user-id" });
    assert.deepEqual(received, {
      method: "POST",
      url: "/auth/v1/admin/users",
      apiKey: "local-test-admin-key",
      authorization: "Bearer local-test-admin-key",
      contentType: "application/json",
      body: {
        email,
        password: "synthetic-test-password",
        email_confirm: true,
      },
    });
  } finally {
    await new Promise((resolve) => authServer.close(resolve));
  }
});

test("local Auth user creation refuses a port outside the active stack before fetch", async () => {
  let fetchCalled = false;
  const status = {
    apiUrl: "http://127.0.0.1:20001",
    mailpitUrl: "http://127.0.0.1:26299",
    publicKey: "local-test-publishable-key",
    adminKey: "local-test-admin-key",
  };
  await assert.rejects(
    createLocalAuthUser({
      apiUrl: "http://127.0.0.1:20002",
      status,
      adminKey: "local-test-admin-key",
      email: "sigs-e2e-create@example.com",
      password: "synthetic-test-password",
      fetchImpl: async () => {
        fetchCalled = true;
        throw new Error("unexpected-fetch");
      },
    }),
    /local-auth-create-configuration/,
  );
  assert.equal(fetchCalled, false);

  await assert.rejects(
    createLocalAuthUser({
      apiUrl: status.apiUrl,
      status,
      adminKey: "different-admin-key",
      email: "sigs-e2e-create@example.com",
      password: "synthetic-test-password",
      fetchImpl: async () => {
        fetchCalled = true;
        throw new Error("unexpected-fetch");
      },
    }),
    /local-auth-create-configuration/,
  );
  assert.equal(fetchCalled, false);
});

test("local Auth user creation fails without following a redirect", async () => {
  let redirectedRequests = 0;
  const targetServer = createHttpServer((_request, response) => {
    redirectedRequests += 1;
    response.writeHead(201, { "content-type": "application/json" });
    response.end(JSON.stringify({ id: "redirected-user-id" }));
  });
  const targetPort = await listenInLocalApiRange(targetServer);
  const authServer = createHttpServer((_request, response) => {
    response.writeHead(307, {
      location: `http://127.0.0.1:${targetPort}/redirected`,
    });
    response.end();
  });
  const apiPort = await listenInLocalApiRange(authServer);
  const apiUrl = `http://127.0.0.1:${apiPort}`;

  try {
    await assert.rejects(
      createLocalAuthUser({
        apiUrl,
        status: {
          apiUrl,
          mailpitUrl: "http://127.0.0.1:26299",
          publicKey: "local-test-publishable-key",
          adminKey: "local-test-admin-key",
        },
        adminKey: "local-test-admin-key",
        email: "sigs-e2e-create@example.com",
        password: "synthetic-test-password",
      }),
      TypeError,
    );
    assert.equal(redirectedRequests, 0);
  } finally {
    await Promise.all(
      [authServer, targetServer].map(
        (server) => new Promise((resolve) => server.close(resolve)),
      ),
    );
  }
});

test("Supabase status parsing keeps only the required endpoint and key values", () => {
  assert.deepEqual(
    parseSupabaseStatusOutput(
      [
        "API_URL='http://127.0.0.1:26171'",
        "MAILPIT_URL='http://127.0.0.1:26299'",
        "PUBLISHABLE_KEY='publishable-fixture'",
        "SERVICE_ROLE_KEY='service-fixture'",
        "UNRELATED_SETTING='ignored'",
      ].join("\n"),
    ),
    {
      apiUrl: "http://127.0.0.1:26171",
      mailpitUrl: "http://127.0.0.1:26299",
      publicKey: "publishable-fixture",
      adminKey: "service-fixture",
    },
  );
});

test("Auth runner accepts only URLs and keys from the active stack status", () => {
  const status = {
    apiUrl: "http://127.0.0.1:26171",
    mailpitUrl: "http://127.0.0.1:26299",
    publicKey: "publishable-fixture",
    adminKey: "service-fixture",
  };
  assert.deepEqual(resolveLocalAuthConfig({}, status), status);
  assert.throws(
    () => resolveLocalAuthConfig({ apiUrl: "http://127.0.0.1:20001" }, status),
    (error) => error.failedAt === "local-api-status-guard",
  );
  assert.throws(
    () =>
      resolveLocalAuthConfig({ mailpitUrl: "http://127.0.0.1:20002" }, status),
    (error) => error.failedAt === "mailpit-status-guard",
  );
  assert.throws(
    () => resolveLocalAuthConfig({ adminKey: "different-key" }, status),
    (error) => error.failedAt === "local-admin-key-status-guard",
  );
});

function runRunner(env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["scripts/e2e/local-auth-mfa.mjs"], {
      encoding: "utf8",
      env: { ...process.env, ...env },
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    const timeout = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("local Auth runner guard timed out"));
    }, 5_000);
    child.stdout.setEncoding("utf8").on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.setEncoding("utf8").on("data", (chunk) => {
      stderr += chunk;
    });
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", (code) => {
      clearTimeout(timeout);
      if (code !== 1) {
        reject(new Error(`unexpected runner exit ${code}: ${stderr}`));
        return;
      }
      try {
        resolve(JSON.parse(stdout.trim().split(/\r?\n/).at(-1)));
      } catch (error) {
        reject(error);
      }
    });
  });
}

async function occupyAppPort() {
  const server = createServer();
  try {
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(3000, "127.0.0.1", resolve);
    });
    return { server, owned: true };
  } catch (error) {
    if (error.code !== "EADDRINUSE") throw error;
    return { server: undefined, owned: false };
  }
}

async function listenInLocalApiRange(server) {
  for (let port = 20_000; port <= 20_100; port += 1) {
    const error = await new Promise((resolve) => {
      server.once("error", resolve);
      server.listen(port, "127.0.0.1", () => resolve(undefined));
    });
    if (!error) return port;
    if (error.code !== "EADDRINUSE") throw error;
  }
  throw new Error("No free local API test port available");
}

test("local Auth runner rejects unsafe app origins before binding", () => {
  const unsafeOrigins = [
    "http://192.0.2.1:3000",
    "https://127.0.0.1:3000",
    "http://127.0.0.1:3000/path",
    "http://user@127.0.0.1:3000",
    "http://127.0.0.1:19999",
    "http://127.0.0.1:26171",
    "http://127.0.0.1:3000/?next=example.com",
  ];

  for (const origin of unsafeOrigins) {
    const result = spawnSync(
      process.execPath,
      ["scripts/e2e/local-auth-mfa.mjs"],
      {
        encoding: "utf8",
        env: {
          ...process.env,
          SIGS_LOCAL_E2E_ORIGIN: origin,
          SIGS_LOCAL_E2E_API_URL: "http://127.0.0.1:20001",
          SIGS_LOCAL_E2E_PUBLIC_KEY: "local-test-key",
          SIGS_LOCAL_E2E_SERVICE_ROLE_KEY: "local-test-admin-key",
          SIGS_LOCAL_E2E_MAILPIT_URL: "http://127.0.0.1:20002",
        },
        timeout: 5_000,
        windowsHide: true,
      },
    );

    assert.equal(result.error, undefined, origin);
    const output = result.stdout.trim().split(/\r?\n/).at(-1);
    assert.ok(output, origin);
    assert.equal(JSON.parse(output).stage, "local-origin-guard", origin);
  }
});

test("local Auth runner rejects API URLs with credentials or path components", async () => {
  const occupied = await occupyAppPort();
  const unsafeUrls = [
    "http://user:secret@127.0.0.1:20001",
    "http://127.0.0.1:20001/unexpected",
    "http://127.0.0.1:20001/?token=unexpected",
    "http://127.0.0.1:20001/#unexpected",
  ];

  try {
    for (const apiUrl of unsafeUrls) {
      const result = await runRunner({
        SIGS_LOCAL_E2E_API_URL: apiUrl,
        SIGS_LOCAL_E2E_PUBLIC_KEY: "local-test-key",
        SIGS_LOCAL_E2E_SERVICE_ROLE_KEY: "local-test-admin-key",
        SIGS_LOCAL_E2E_MAILPIT_URL: "http://127.0.0.1:26299",
      });
      assert.equal(result.stage, "local-only-guard", apiUrl);
    }
  } finally {
    if (occupied.owned) {
      await new Promise((resolve) => occupied.server.close(resolve));
    }
  }
});

test("local Auth runner rejects Mailpit URLs with credentials or path components", async () => {
  const occupied = await occupyAppPort();
  const unsafeUrls = [
    "http://user:secret@127.0.0.1:26299",
    "http://127.0.0.1:26299/unexpected",
    "http://127.0.0.1:26299/?token=unexpected",
    "http://127.0.0.1:26299/#unexpected",
  ];

  try {
    for (const mailpitUrl of unsafeUrls) {
      const result = await runRunner({
        SIGS_LOCAL_E2E_API_URL: "http://127.0.0.1:20001",
        SIGS_LOCAL_E2E_PUBLIC_KEY: "local-test-key",
        SIGS_LOCAL_E2E_SERVICE_ROLE_KEY: "local-test-admin-key",
        SIGS_LOCAL_E2E_MAILPIT_URL: mailpitUrl,
      });
      assert.equal(result.stage, "mailpit-local-only-guard", mailpitUrl);
    }
  } finally {
    if (occupied.owned) {
      await new Promise((resolve) => occupied.server.close(resolve));
    }
  }
});

test("local Auth cleanup finds the generated account beyond page ten", async () => {
  const email = "sigs-e2e-cleanup@example.com";
  const users = [
    { id: "unrelated-local-user", email: "other@example.invalid" },
    ...Array.from({ length: 9_999 }, (_, index) => ({
      id: `unrelated-user-${index}`,
      email: `other-${index}@example.invalid`,
    })),
    { id: "synthetic-user-created", email },
  ];
  const deletedIds = [];
  const adminServer = createHttpServer(async (request, response) => {
    const url = new URL(request.url, "http://127.0.0.1");

    if (request.method === "GET" && url.pathname === "/auth/v1/admin/users") {
      const page = Number(url.searchParams.get("page") ?? "1");
      const perPage = Number(url.searchParams.get("per_page") ?? "1000");
      response.writeHead(200, { "content-type": "application/json" });
      response.end(
        JSON.stringify({
          users: users.slice((page - 1) * perPage, page * perPage),
        }),
      );
      return;
    }

    const deleteMatch = /^\/auth\/v1\/admin\/users\/([^/]+)$/.exec(
      url.pathname,
    );
    if (request.method === "DELETE" && deleteMatch) {
      deletedIds.push(deleteMatch[1]);
      const index = users.findIndex((user) => user.id === deleteMatch[1]);
      if (index >= 0) users.splice(index, 1);
      response.writeHead(204).end();
      return;
    }

    response.writeHead(404).end();
  });
  const apiPort = await listenInLocalApiRange(adminServer);
  const apiUrl = `http://127.0.0.1:${apiPort}`;

  try {
    const result = await removeLocalAuthUser({
      apiUrl,
      expectedApiUrl: apiUrl,
      adminKey: "local-test-admin-key",
      email,
      creationAttempted: true,
    });

    assert.equal(result, 204);
    assert.deepEqual(deletedIds, ["synthetic-user-created"]);
    assert.equal(users.length, 10_000);
    assert.equal(users[0].id, "unrelated-local-user");
  } finally {
    await new Promise((resolve) => adminServer.close(resolve));
  }
});

test("local Auth cleanup bounds a request that stops responding", async () => {
  const adminServer = createHttpServer(async (request, response) => {
    const url = new URL(request.url, "http://127.0.0.1");
    if (request.method === "GET" && url.pathname === "/auth/v1/admin/users") {
      return;
    }

    response.writeHead(404).end();
  });
  const apiPort = await listenInLocalApiRange(adminServer);
  const apiUrl = `http://127.0.0.1:${apiPort}`;

  try {
    await assert.rejects(
      removeLocalAuthUser({
        apiUrl,
        expectedApiUrl: apiUrl,
        adminKey: "local-test-admin-key",
        email: "sigs-e2e-cleanup@example.com",
        creationAttempted: true,
        requestTimeoutMs: 25,
        cleanupDeadlineMs: 100,
      }),
    );
  } finally {
    adminServer.closeAllConnections();
    await new Promise((resolve) => adminServer.close(resolve));
  }
});

test("local Auth cleanup rejects an API outside the active stack status", async () => {
  let fetchCalled = false;

  await assert.rejects(
    removeLocalAuthUser({
      apiUrl: "http://127.0.0.1:26172",
      expectedApiUrl: "http://127.0.0.1:26171",
      adminKey: "local-test-admin-key",
      email: "sigs-e2e-cleanup@example.com",
      creationAttempted: true,
      fetchImpl: async () => {
        fetchCalled = true;
        throw new Error("unexpected-fetch");
      },
    }),
    /local-auth-cleanup-configuration/,
  );

  assert.equal(fetchCalled, false);
});

test("local Auth cleanup does not follow redirects during account lookup", async () => {
  let redirectedRequests = 0;
  const targetServer = createHttpServer((_request, response) => {
    redirectedRequests += 1;
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ users: [] }));
  });
  const targetPort = await listenInLocalApiRange(targetServer);
  const authServer = createHttpServer((_request, response) => {
    response.writeHead(307, {
      location: `http://127.0.0.1:${targetPort}/redirected`,
    });
    response.end();
  });
  const apiPort = await listenInLocalApiRange(authServer);
  const apiUrl = `http://127.0.0.1:${apiPort}`;

  try {
    await assert.rejects(
      removeLocalAuthUser({
        apiUrl,
        expectedApiUrl: apiUrl,
        adminKey: "local-test-admin-key",
        email: "sigs-e2e-cleanup@example.com",
        creationAttempted: true,
      }),
      TypeError,
    );
    assert.equal(redirectedRequests, 0);
  } finally {
    await Promise.all(
      [authServer, targetServer].map(
        (server) => new Promise((resolve) => server.close(resolve)),
      ),
    );
  }
});

test("local Auth cleanup does not follow redirects during account deletion", async () => {
  let redirectedRequests = 0;
  const targetServer = createHttpServer((_request, response) => {
    redirectedRequests += 1;
    response.writeHead(204).end();
  });
  const targetPort = await listenInLocalApiRange(targetServer);
  const authServer = createHttpServer((_request, response) => {
    response.writeHead(307, {
      location: `http://127.0.0.1:${targetPort}/redirected`,
    });
    response.end();
  });
  const apiPort = await listenInLocalApiRange(authServer);
  const apiUrl = `http://127.0.0.1:${apiPort}`;

  try {
    await assert.rejects(
      removeLocalAuthUser({
        apiUrl,
        expectedApiUrl: apiUrl,
        adminKey: "local-test-admin-key",
        email: "sigs-e2e-cleanup@example.com",
        userId: "synthetic-user-id",
        creationAttempted: true,
      }),
      TypeError,
    );
    assert.equal(redirectedRequests, 0);
  } finally {
    await Promise.all(
      [authServer, targetServer].map(
        (server) => new Promise((resolve) => server.close(resolve)),
      ),
    );
  }
});
