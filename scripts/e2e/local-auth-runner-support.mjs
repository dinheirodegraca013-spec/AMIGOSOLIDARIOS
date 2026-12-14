const loopbackHosts = new Set(["127.0.0.1", "localhost"]);

export function isSafeLocalServiceUrl(value) {
  if (typeof value !== "string") return false;
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  const port = Number(url.port);
  return (
    url.protocol === "http:" &&
    loopbackHosts.has(url.hostname) &&
    Number.isInteger(port) &&
    port >= 20_000 &&
    port <= 32_767 &&
    url.username === "" &&
    url.password === "" &&
    url.pathname === "/" &&
    url.search === "" &&
    url.hash === ""
  );
}

export function localServiceUrlMatchesStatus(value, expected) {
  if (!isSafeLocalServiceUrl(value) || !isSafeLocalServiceUrl(expected)) {
    return false;
  }
  const actualUrl = new URL(value);
  const expectedUrl = new URL(expected);
  return (
    actualUrl.protocol === expectedUrl.protocol &&
    actualUrl.port === expectedUrl.port &&
    (actualUrl.hostname === expectedUrl.hostname ||
      (loopbackHosts.has(actualUrl.hostname) &&
        loopbackHosts.has(expectedUrl.hostname)))
  );
}

export function parseSupabaseStatusOutput(output) {
  const values = Object.fromEntries(
    String(output)
      .split(/\r?\n/)
      .flatMap((line) => {
        const match = /^\s*(?:export\s+)?([A-Z_]+)=(.*)$/.exec(line);
        if (!match) return [];
        let value = match[2].trim();
        if (
          (value.startsWith("'") && value.endsWith("'")) ||
          (value.startsWith('"') && value.endsWith('"'))
        ) {
          value = value.slice(1, -1);
        }
        return [[match[1], value]];
      }),
  );
  return {
    apiUrl: values.API_URL,
    mailpitUrl: values.MAILPIT_URL,
    publicKey: values.PUBLISHABLE_KEY ?? values.ANON_KEY,
    adminKey: values.SERVICE_ROLE_KEY,
  };
}

function requireLocalAuthConfig(condition, failedAt) {
  if (!condition) {
    throw Object.assign(new Error("local E2E failed"), { failedAt });
  }
}

export function resolveLocalAuthConfig(overrides, status) {
  requireLocalAuthConfig(
    Boolean(
      status?.apiUrl &&
        status.mailpitUrl &&
        status.publicKey &&
        status.adminKey,
    ),
    "local-supabase-status-values",
  );

  const apiUrl = overrides.apiUrl ?? status.apiUrl;
  const mailpitUrl = overrides.mailpitUrl ?? status.mailpitUrl;
  requireLocalAuthConfig(isSafeLocalServiceUrl(apiUrl), "local-only-guard");
  requireLocalAuthConfig(
    isSafeLocalServiceUrl(mailpitUrl),
    "mailpit-local-only-guard",
  );
  requireLocalAuthConfig(
    localServiceUrlMatchesStatus(apiUrl, status.apiUrl),
    "local-api-status-guard",
  );
  requireLocalAuthConfig(
    localServiceUrlMatchesStatus(mailpitUrl, status.mailpitUrl),
    "mailpit-status-guard",
  );
  if (overrides.publicKey !== undefined) {
    requireLocalAuthConfig(
      overrides.publicKey === status.publicKey,
      "local-public-key-status-guard",
    );
  }
  if (overrides.adminKey !== undefined) {
    requireLocalAuthConfig(
      overrides.adminKey === status.adminKey,
      "local-admin-key-status-guard",
    );
  }

  return {
    apiUrl,
    mailpitUrl,
    publicKey: status.publicKey,
    adminKey: status.adminKey,
  };
}

export async function createLocalAuthUser({
  apiUrl,
  status,
  adminKey,
  email,
  password,
  fetchImpl = fetch,
  requestTimeoutMs = 10_000,
}) {
  if (
    !status ||
    !localServiceUrlMatchesStatus(apiUrl, status.apiUrl) ||
    typeof adminKey !== "string" ||
    adminKey.length === 0 ||
    adminKey !== status.adminKey ||
    typeof email !== "string" ||
    email.length === 0 ||
    typeof password !== "string" ||
    password.length === 0
  ) {
    throw new Error("local-auth-create-configuration");
  }

  return fetchImpl(`${apiUrl}/auth/v1/admin/users`, {
    method: "POST",
    redirect: "error",
    headers: {
      apikey: adminKey,
      authorization: `Bearer ${adminKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ email, password, email_confirm: true }),
    signal: AbortSignal.timeout(requestTimeoutMs),
  });
}

export async function removeLocalAuthUser({
  apiUrl,
  expectedApiUrl,
  adminKey,
  userId,
  email,
  creationAttempted,
  fetchImpl = fetch,
  requestTimeoutMs = 3_000,
  cleanupDeadlineMs = 10_000,
}) {
  if (!userId && !creationAttempted) return 204;
  if (
    !localServiceUrlMatchesStatus(apiUrl, expectedApiUrl) ||
    typeof adminKey !== "string" ||
    adminKey.length === 0 ||
    typeof email !== "string"
  ) {
    throw new Error("local-auth-cleanup-configuration");
  }

  const fetchWithTimeout = (url, options, timeoutMs) =>
    fetchImpl(url, {
      ...options,
      redirect: "error",
      signal: AbortSignal.timeout(timeoutMs),
    });
  const adminUsersUrl = `${apiUrl}/auth/v1/admin/users`;
  let cleanupUserId = userId;

  if (!cleanupUserId) {
    const deadline = Date.now() + cleanupDeadlineMs;
    for (let page = 1; !cleanupUserId; page += 1) {
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 0) throw new Error("local-auth-cleanup-timeout");
      const lookup = await fetchWithTimeout(
        `${adminUsersUrl}?page=${page}&per_page=1000`,
        {
          headers: {
            apikey: adminKey,
            authorization: `Bearer ${adminKey}`,
          },
        },
        Math.min(requestTimeoutMs, remainingMs),
      );
      if (!lookup.ok) return lookup.status;
      const body = await lookup.json();
      if (!Array.isArray(body.users)) return 500;
      const match = body.users.find(
        (user) =>
          typeof user.email === "string" &&
          user.email.toLowerCase() === email.toLowerCase(),
      );
      if (typeof match?.id === "string") cleanupUserId = match.id;
      if (!cleanupUserId && body.users.length < 1000) return 204;
    }
  }

  const removed = await fetchWithTimeout(
    `${adminUsersUrl}/${encodeURIComponent(cleanupUserId)}`,
    {
      method: "DELETE",
      headers: {
        apikey: adminKey,
        authorization: `Bearer ${adminKey}`,
      },
    },
    requestTimeoutMs,
  );
  return removed.status;
}
