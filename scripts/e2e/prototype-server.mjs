import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { resolve } from "node:path";

const nextCli = resolve("node_modules/next/dist/bin/next");

export async function reservePrototypePort() {
  const server = createServer();
  await new Promise((resolveListen, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolveListen);
  });
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Porta local indisponível para o E2E do protótipo.");
  }
  await new Promise((resolveClose, reject) => {
    server.close((error) => (error ? reject(error) : resolveClose()));
  });
  return address.port;
}

export function startPrototypeE2EServer(port) {
  const useExistingBuild = process.env.SIGS_E2E_USE_EXISTING_BUILD === "1";
  if (useExistingBuild && !existsSync(resolve(".next/BUILD_ID"))) {
    throw new Error(
      "SIGS_E2E_USE_EXISTING_BUILD exige um build existente em .next",
    );
  }

  return spawn(
    process.execPath,
    [
      nextCli,
      useExistingBuild ? "start" : "dev",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        ...(useExistingBuild
          ? {}
          : { SIGS_E2E_TURBOPACK_ROOT: resolve(process.cwd(), "..") }),
      },
      stdio: "ignore",
      windowsHide: true,
    },
  );
}
