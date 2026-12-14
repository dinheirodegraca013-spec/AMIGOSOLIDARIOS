import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { findPrematureServerComponentClientCallSites } from "./server-callsite-guard";

function collectTypeScriptFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return collectTypeScriptFiles(path);
    return entry.isFile() && /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

describe("Supabase Server Component client callsite guard", () => {
  it("allows only the approved workspace, unit, services, categories, contact channels, queue, beneficiaries and MFA pages", () => {
    const source =
      "import { createSupabaseServerComponentClient } from '@/lib/supabase/server';\nawait createSupabaseServerComponentClient();";
    const nested = "src/features/other/src/app/workspace/page.tsx";
    expect(
      findPrematureServerComponentClientCallSites([
        { path: "src/app/workspace/page.tsx", source },
        { path: "src/app/workspace/units/page.tsx", source },
        { path: "src/app/workspace/units/[unitId]/services/page.tsx", source },
        {
          path: "src/app/workspace/units/[unitId]/categories/page.tsx",
          source,
        },
        {
          path: "src/app/workspace/units/[unitId]/contact-channels/page.tsx",
          source,
        },
        { path: "src/app/workspace/units/[unitId]/queue/page.tsx", source },
        { path: "src/app/workspace/beneficiaries/page.tsx", source },
        { path: "src/app/mfa/page.tsx", source },
        { path: nested, source },
      ]),
    ).toEqual([nested]);
  });
  it("detects calls in application code but ignores imports, comments and tests", () => {
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path: "src/app/page.tsx",
        source:
          "import { createSupabaseServerComponentClient } from '../lib/supabase/server';\nawait createSupabaseServerComponentClient();",
      },
      {
        path: "src/lib/supabase/server.ts",
        source:
          "export async function createSupabaseServerComponentClient() { return {}; }",
      },
      {
        path: "src/app/page.test.tsx",
        source: "await createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/help.ts",
        source: "// createSupabaseServerComponentClient() is reserved for 01C",
      },
    ]);

    expect(callsites).toEqual(["src/app/page.tsx"]);
  });

  it("does not exempt nested files that merely share the server module suffix", () => {
    const path = "src/features/example/src/lib/supabase/server.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "import { createSupabaseServerComponentClient } from '../../../../../lib/supabase/server';\nawait createSupabaseServerComponentClient();",
      },
    ]);

    expect(callsites).toEqual([path]);
  });

  it("does not treat a third-party package suffix as the project server module", () => {
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path: "src/app/vendor-client.ts",
        source:
          "import { createSupabaseServerComponentClient } from '@vendor/lib/supabase/server';\ncreateSupabaseServerComponentClient();",
      },
    ]);

    expect(callsites).toEqual([]);
  });

  it("recognizes the configured project alias for the server module", () => {
    const path = "src/app/aliased-server.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "import { createSupabaseServerComponentClient } from '@/lib/supabase/server';\ncreateSupabaseServerComponentClient();",
      },
    ]);

    expect(callsites).toEqual([path]);
  });

  it("detects passing a reserved server client factory to a helper", () => {
    const path = "src/app/passed-server-client-factory.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nfunction invoke<T>(callback: () => T): T { return callback(); }\nexport async function Page() { return invoke(createClient); }",
      },
    ]);

    expect(callsites).toEqual([path]);
  });

  it("detects reserved server client factories called through object and array slots", () => {
    const sources = [
      {
        path: "src/app/object-stored-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nconst factories = { createClient };\nawait factories.createClient();",
      },
      {
        path: "src/app/array-stored-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nconst factories = [createClient];\nawait factories[0]();",
      },
      {
        path: "src/app/assigned-stored-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nlet factories;\nfactories = [createClient];\nawait factories[0]();",
      },
      {
        path: "src/app/array-slot-assigned-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nconst factories: Array<() => unknown> = [];\nfactories[0] = createClient;\nawait factories[0]();",
      },
      {
        path: "src/app/aliased-array-slot-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nconst index = 0;\nconst factories: Array<() => unknown> = [];\nfactories[index] = createClient;\nawait factories[index]();",
      },
      {
        path: "src/app/aliased-container-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nconst factories = [createClient];\nconst aliases = factories;\nawait aliases[0]();",
      },
      {
        path: "src/app/mutated-container-alias-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nconst factories: Array<() => unknown> = [];\nconst aliases = factories;\nfactories[0] = createClient;\nawait aliases[0]();",
      },
      {
        path: "src/app/module-initialized-after-page-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nlet factories: Array<() => unknown>;\nexport function Page() { return factories[0](); }\nfactories = [createClient];",
      },
      {
        path: "src/app/module-declared-after-page-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nexport function Page() { return factories[0](); }\nconst factories = [createClient];",
      },
      {
        path: "src/app/closure-declared-container-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nexport function Page() { function render() { return factories[0](); } const factories = [createClient]; return render(); }",
      },
      {
        path: "src/app/object-slot-assigned-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nconst factories: Record<string, () => unknown> = {};\nfactories.createClient = createClient;\nawait factories.createClient();",
      },
      {
        path: "src/app/shadowed-stored-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nconst factories = { createClient };\nexport function Page(createClient: () => unknown) { return factories.createClient(); }",
      },
      {
        path: "src/app/conditionally-overwritten-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nlet factories = [createClient];\nif (Math.random() > 0.5) factories = [() => ({})];\nawait factories[0]();",
      },
      {
        path: "src/app/conditionally-assigned-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nlet factories = [() => ({})];\nif (Math.random() > 0.5) factories = [createClient];\nawait factories[0]();",
      },
    ];
    const callsites = findPrematureServerComponentClientCallSites(sources);

    expect(callsites).toEqual(sources.map(({ path }) => path));
  });

  it("ignores a stored client factory overwritten before the property call", () => {
    const path = "src/app/overwritten-client-factory.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nlet factories = [createClient];\nfactories = [() => ({})];\nawait factories[0]();",
      },
    ]);

    expect(callsites).toEqual([]);
  });

  it("ignores client factories overwritten in an object or array slot", () => {
    const sources = [
      {
        path: "src/app/overwritten-array-slot-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nconst factories: Array<() => unknown> = [createClient];\nfactories[0] = () => ({});\nawait factories[0]();",
      },
      {
        path: "src/app/overwritten-object-slot-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nconst factories: Record<string, () => unknown> = { createClient };\n factories.createClient = () => ({});\nawait factories.createClient();",
      },
    ];

    expect(findPrematureServerComponentClientCallSites(sources)).toEqual([]);
  });

  it("uses final module initialization when a container is overwritten after a page declaration", () => {
    const path = "src/app/module-overwritten-container-client-factory.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nlet factories: Array<() => unknown> = [createClient];\nexport function Page() { return factories[0](); }\nfactories = [() => ({})];",
      },
    ]);

    expect(callsites).toEqual([]);
  });

  it("ignores assignments in uncalled functions but follows directly called helpers", () => {
    const sources = [
      {
        path: "src/app/unused-helper-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nlet factories = [() => ({})];\nfunction unused() { factories = [createClient]; }\nexport function Page() { return factories[0](); }",
      },
      {
        path: "src/app/called-helper-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nlet factories = [() => ({})];\nfunction initialize() { factories = [createClient]; }\nexport function Page() { initialize(); return factories[0](); }",
      },
      {
        path: "src/app/shadowed-helper-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nlet factories = [() => ({})];\nfunction initialize() { factories = [createClient]; }\nexport function Page() { const initialize = () => {}; initialize(); return factories[0](); }",
      },
      {
        path: "src/app/aliased-called-helper-client-factory.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nlet factories = [() => ({})];\nfunction initialize() { factories = [createClient]; }\nconst start = initialize;\nexport function Page() { start(); return factories[0](); }",
      },
    ];

    expect(findPrematureServerComponentClientCallSites(sources)).toEqual([
      sources[1].path,
      sources[3].path,
    ]);
  });

  it("detects a reserved server client passed as a dynamic import rejection handler", () => {
    const path = "src/app/passed-client-as-rejection-handler.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "import { createSupabaseServerComponentClient as createClient } from '@/lib/supabase/server';\nawait import('../lib/supabase/server').then((serverModule) => serverModule, createClient);",
      },
    ]);

    expect(callsites).toEqual([path]);
  });

  it("detects aliased named imports and namespace property calls", () => {
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path: "src/app/aliased.ts",
        source:
          "import { createSupabaseServerComponentClient as getServerClient } from '../lib/supabase/server';\nconst clientFactory = getServerClient;\nawait clientFactory();",
      },
      {
        path: "src/app/namespaced.ts",
        source:
          "import * as serverClients from '../lib/supabase/server';\nawait serverClients.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/computed.ts",
        source:
          "import * as serverClients from '../lib/supabase/server';\nawait serverClients['createSupabaseServerComponentClient']();",
      },
      {
        path: "src/app/computed-template.ts",
        source:
          "import * as serverClients from '../lib/supabase/server';\nawait serverClients[`createSupabaseServerComponentClient`]();",
      },
      {
        path: "src/app/dynamic-import.ts",
        source:
          "const serverClients = await import('../lib/supabase/server');\nawait serverClients.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/dynamic-destructure.ts",
        source:
          "const { createSupabaseServerComponentClient: getServerClient } = await import('../lib/supabase/server');\nawait getServerClient();",
      },
      {
        path: "src/lib/supabase/consumer.ts",
        source:
          "const { createSupabaseServerComponentClient: getServerClient } = await import('./server');\nawait getServerClient();",
      },
      {
        path: "src/app/dynamic-js-extension.ts",
        source:
          "const { createSupabaseServerComponentClient: getServerClient } = await import('../lib/supabase/server.js');\nawait getServerClient();",
      },
      {
        path: "src/app/dynamic-module-destructure.ts",
        source:
          "const serverModule = await import('../lib/supabase/server.js');\nconst { createSupabaseServerComponentClient: getServerClient } = serverModule;\nawait getServerClient();",
      },
      {
        path: "src/app/destructured.ts",
        source:
          "import * as serverClients from '../lib/supabase/server';\nconst { createSupabaseServerComponentClient: getServerClient } = serverClients;\nawait getServerClient();",
      },
      {
        path: "src/app/unrelated-module.ts",
        source:
          "import { createSupabaseServerComponentClient } from '../lib/other-server';\nawait createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/unrelated-namespace.ts",
        source:
          "import * as unrelated from '../lib/other-server';\nawait unrelated.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/computed-destructure.ts",
        source:
          "const { ['createSupabaseServerComponentClient']: getServerClient } = await import('../lib/supabase/server');\nawait getServerClient();",
      },
      {
        path: "src/app/computed-namespace-destructure.ts",
        source:
          "import * as serverClients from '../lib/supabase/server';\nconst { ['createSupabaseServerComponentClient']: getServerClient } = serverClients;\nawait getServerClient();",
      },
      {
        path: "src/app/commonjs-destructure.ts",
        source:
          "const { createSupabaseServerComponentClient: getServerClient } = require('../lib/supabase/server');\nawait getServerClient();",
      },
      {
        path: "src/app/commonjs-namespace.ts",
        source:
          "const serverModule = require('../lib/supabase/server');\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/dynamic-aliased-path.ts",
        source:
          "const serverModulePath = '../lib/supabase/server';\nconst { createSupabaseServerComponentClient: getServerClient } = await import(serverModulePath);\nawait getServerClient();",
      },
      {
        path: "src/app/commonjs-aliased-path.ts",
        source:
          "const serverModulePath = '../lib/supabase/server';\nconst serverModule = require(serverModulePath);\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/aliased-path-shadow.ts",
        source:
          "const serverModulePath = '../lib/supabase/server';\nfunction callServerClient() { const { createSupabaseServerComponentClient: getServerClient } = require(serverModulePath); getServerClient(); }\nfunction unrelated() { const serverModulePath = '../lib/other-server'; return serverModulePath; }",
      },
      {
        path: "src/app/mutable-module-path.ts",
        source:
          "let serverModulePath = '../lib/supabase/server';\nconst serverModule = await import(serverModulePath);\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/mutable-module-path-assigned.ts",
        source:
          "let serverModulePath = '../lib/other-server';\nserverModulePath = '../lib/supabase/server';\nconst serverModule = await import(serverModulePath);\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/chained-module-path.ts",
        source:
          "const serverModulePath = '../lib/supabase/server';\nconst modulePath = serverModulePath;\nconst serverModule = await import(modulePath);\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/commonjs-chained-path.ts",
        source:
          "const serverModulePath = '../lib/supabase/server';\nconst modulePath = serverModulePath;\nconst serverModule = require(modulePath);\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/conditional-module-path.ts",
        source:
          "const modulePath = useSupabase ? '../lib/supabase/server' : '../lib/other-server';\nconst serverModule = await import(modulePath);\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/aliased-require.ts",
        source:
          "const loadModule = require;\nconst loadServerModule = loadModule;\nconst serverModule = loadServerModule('../lib/supabase/server');\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/asserted-module-path.ts",
        source:
          "const serverModulePath = '../lib/supabase/server' as const;\nconst serverModule = await import(serverModulePath);\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/var-module-path.ts",
        source:
          "var serverModulePath = '../lib/supabase/server';\nconst serverModule = await import(serverModulePath);\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/var-hoisted-module-path.ts",
        source:
          "if (useSupabase) { var serverModulePath = '../lib/supabase/server'; }\nconst serverModule = await import(serverModulePath);\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/template-module-path.ts",
        source:
          "const serverFile = 'server';\nconst modulePath = `../lib/supabase/$" +
          "{serverFile}`;\nconst serverModule = await import(modulePath);\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/asserted-dynamic-import.ts",
        source:
          "export {};\nconst serverModule = await (import('../lib/supabase/server') as Promise<typeof import('../lib/supabase/server')>);\nawait serverModule.createSupabaseServerComponentClient();",
      },
      {
        path: "src/app/assigned-client-alias.ts",
        source:
          "export {};\nconst serverModule = await import('../lib/supabase/server');\nlet createClient = unrelatedClient;\ncreateClient = serverModule.createSupabaseServerComponentClient;\nawait createClient();",
      },
      {
        path: "src/app/destructured-assignment-client.ts",
        source:
          "export {};\nconst serverModule = await import('../lib/supabase/server');\nlet createClient;\n({ createSupabaseServerComponentClient: createClient } = serverModule);\nawait createClient();",
      },
      {
        path: "src/app/computed-destructured-assignment-client.ts",
        source:
          "export {};\nconst serverModule = await import('../lib/supabase/server');\nlet createClient;\n({ ['createSupabaseServerComponentClient']: createClient } = serverModule);\nawait createClient();",
      },
      {
        path: "src/app/client-call-method.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\ncreateClient.call(null);",
      },
      {
        path: "src/app/client-apply-method.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\ncreateClient.apply(null, []);",
      },
      {
        path: "src/app/bound-client-alias.ts",
        source:
          "const serverModule = await import('../lib/supabase/server');\nconst boundClient = serverModule.createSupabaseServerComponentClient.bind(serverModule);\nawait boundClient();\nawait serverModule.createSupabaseServerComponentClient.bind(serverModule)();",
      },
      {
        path: "src/app/reflect-apply-client.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\nReflect.apply(createClient, null, []);\nReflect['apply'](createClient, null, []);",
      },
      {
        path: "src/app/reflect-apply-namespace-client.ts",
        source:
          "const serverModule = await import('../lib/supabase/server');\nReflect.apply(serverModule.createSupabaseServerComponentClient, serverModule, []);\nReflect['apply'](serverModule.createSupabaseServerComponentClient, serverModule, []);",
      },
      {
        path: "src/app/aliased-reflect-apply.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\nconst invoke = Reflect.apply;\ninvoke(createClient, null, []);",
      },
      {
        path: "src/app/assigned-reflect-apply.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\nlet invoke;\ninvoke = Reflect.apply;\ninvoke(createClient, null, []);",
      },
      {
        path: "src/app/destructured-reflect-apply.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\nconst { apply: invoke } = Reflect;\ninvoke(createClient, null, []);",
      },
      {
        path: "src/app/shorthand-reflect-apply.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\nconst { apply } = Reflect;\napply(createClient, null, []);",
      },
      {
        path: "src/app/computed-reflect-apply-alias.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\nconst invoke = Reflect['apply'];\ninvoke(createClient, null, []);",
      },
      {
        path: "src/app/parenthesized-client-call.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\n(createClient)();",
      },
      {
        path: "src/app/asserted-client-call.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\n(createClient as typeof createClient)();",
      },
      {
        path: "src/app/shadowed-client-alias.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\nfunction callUtility(createClient: () => void) { createClient(); }",
      },
      {
        path: "src/app/shadowed-client-local-variable.ts",
        source:
          "import { createSupabaseServerComponentClient as createClient } from '../lib/supabase/server';\nfunction callUtility() { const createClient = () => {}; createClient(); }",
      },
      {
        path: "src/app/local-client-assigned-after-declaration.ts",
        source:
          "import * as serverModule from '../lib/supabase/server';\nfunction callServerClient() { let createClient; createClient = serverModule.createSupabaseServerComponentClient; createClient(); }",
      },
      {
        path: "src/app/local-client-reassigned.ts",
        source:
          "import * as serverModule from '../lib/supabase/server';\nfunction callServerClient() { let createClient = () => {}; createClient = serverModule.createSupabaseServerComponentClient; createClient(); }",
      },
      {
        path: "src/app/conditional-local-client-assignment.ts",
        source:
          "import * as serverModule from '../lib/supabase/server';\nfunction callServerClient(useSupabase: boolean) { let createClient = () => {}; if (useSupabase) { createClient = serverModule.createSupabaseServerComponentClient; } else { createClient = () => {}; } createClient(); }",
      },
      {
        path: "src/app/local-client-or-assignment.ts",
        source:
          "import * as serverModule from '../lib/supabase/server';\nfunction callServerClient() { let createClient; createClient ||= serverModule.createSupabaseServerComponentClient; createClient(); }",
      },
      {
        path: "src/app/local-client-and-assignment.ts",
        source:
          "import * as serverModule from '../lib/supabase/server';\nfunction callServerClient() { let createClient = maybeClient; createClient &&= serverModule.createSupabaseServerComponentClient; createClient(); }",
      },
      {
        path: "src/app/local-client-nullish-assignment.ts",
        source:
          "import * as serverModule from '../lib/supabase/server';\nfunction callServerClient() { let createClient; createClient ??= serverModule.createSupabaseServerComponentClient; createClient(); }",
      },
      {
        path: "src/app/sibling-block-client-shadow.ts",
        source:
          "import * as serverModule from '../lib/supabase/server';\nfunction callUtility(useSupabase: boolean) { if (useSupabase) { let createClient = () => {}; createClient = serverModule.createSupabaseServerComponentClient; } { let createClient = () => {}; createClient(); } }",
      },
      {
        path: "src/app/closure-parameter-shadows-client.ts",
        source:
          "import * as serverModule from '../lib/supabase/server';\nfunction callServerClient() { let createClient = () => {}; function assignClient(createClient) { createClient = serverModule.createSupabaseServerComponentClient; } assignClient(() => {}); createClient(); }",
      },
      {
        path: "src/app/closure-reassigns-client.ts",
        source:
          "import * as serverModule from '../lib/supabase/server';\nfunction callServerClient() { let createClient = () => {}; function assignClient() { createClient = serverModule.createSupabaseServerComponentClient; } assignClient(); createClient(); }",
      },
    ]);

    expect(callsites).toEqual([
      "src/app/aliased.ts",
      "src/app/namespaced.ts",
      "src/app/computed.ts",
      "src/app/computed-template.ts",
      "src/app/dynamic-import.ts",
      "src/app/dynamic-destructure.ts",
      "src/lib/supabase/consumer.ts",
      "src/app/dynamic-js-extension.ts",
      "src/app/dynamic-module-destructure.ts",
      "src/app/destructured.ts",
      "src/app/computed-destructure.ts",
      "src/app/computed-namespace-destructure.ts",
      "src/app/commonjs-destructure.ts",
      "src/app/commonjs-namespace.ts",
      "src/app/dynamic-aliased-path.ts",
      "src/app/commonjs-aliased-path.ts",
      "src/app/aliased-path-shadow.ts",
      "src/app/mutable-module-path.ts",
      "src/app/mutable-module-path-assigned.ts",
      "src/app/chained-module-path.ts",
      "src/app/commonjs-chained-path.ts",
      "src/app/conditional-module-path.ts",
      "src/app/aliased-require.ts",
      "src/app/asserted-module-path.ts",
      "src/app/var-module-path.ts",
      "src/app/var-hoisted-module-path.ts",
      "src/app/template-module-path.ts",
      "src/app/asserted-dynamic-import.ts",
      "src/app/assigned-client-alias.ts",
      "src/app/destructured-assignment-client.ts",
      "src/app/computed-destructured-assignment-client.ts",
      "src/app/client-call-method.ts",
      "src/app/client-apply-method.ts",
      "src/app/bound-client-alias.ts",
      "src/app/reflect-apply-client.ts",
      "src/app/reflect-apply-namespace-client.ts",
      "src/app/aliased-reflect-apply.ts",
      "src/app/assigned-reflect-apply.ts",
      "src/app/destructured-reflect-apply.ts",
      "src/app/shorthand-reflect-apply.ts",
      "src/app/computed-reflect-apply-alias.ts",
      "src/app/parenthesized-client-call.ts",
      "src/app/asserted-client-call.ts",
      "src/app/local-client-assigned-after-declaration.ts",
      "src/app/local-client-reassigned.ts",
      "src/app/conditional-local-client-assignment.ts",
      "src/app/local-client-or-assignment.ts",
      "src/app/local-client-and-assignment.ts",
      "src/app/local-client-nullish-assignment.ts",
      "src/app/closure-reassigns-client.ts",
    ]);
  });

  it("keeps the current application free of premature client calls", () => {
    const root = resolve(process.cwd(), "src");
    const files = collectTypeScriptFiles(root).map((path) => ({
      path: relative(process.cwd(), path).replaceAll("\\", "/"),
      source: readFileSync(path, "utf8"),
    }));

    expect(findPrematureServerComponentClientCallSites(files)).toEqual([]);
  }, 15_000);

  it("detects inline bound Supabase server client calls", () => {
    const path = "src/app/inline-bound-client.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "const serverModule = await import('../lib/supabase/server');\nawait serverModule.createSupabaseServerComponentClient.bind(serverModule)();",
      },
    ]);

    expect(callsites).toEqual([path]);
  });

  it("detects Supabase server client calls directly from dynamic imports", () => {
    const path = "src/app/direct-dynamic-import-client.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "export {};\nawait (await import('../lib/supabase/server')).createSupabaseServerComponentClient();",
      },
    ]);

    expect(callsites).toEqual([path]);
  });

  it("tracks client aliases read directly from dynamic import property access", () => {
    const path = "src/app/dynamic-import-property-alias.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "export {};\nconst getServerClient = (await import('../lib/supabase/server')).createSupabaseServerComponentClient;\nawait getServerClient();",
      },
    ]);

    expect(callsites).toEqual([path]);
  });

  it("detects indirect calls of clients read from dynamic imports", () => {
    const sources = [
      {
        path: "src/app/dynamic-import-call.ts",
        source:
          "export {};\nconst serverModule = await import('../lib/supabase/server');\nawait serverModule.createSupabaseServerComponentClient.call(serverModule);",
      },
      {
        path: "src/app/dynamic-import-apply.ts",
        source:
          "export {};\nconst serverModule = await import('../lib/supabase/server');\nawait serverModule.createSupabaseServerComponentClient.apply(serverModule, []);",
      },
      {
        path: "src/app/dynamic-import-bind.ts",
        source:
          "export {};\nconst serverModule = await import('../lib/supabase/server');\nawait serverModule.createSupabaseServerComponentClient.bind(serverModule)();",
      },
      {
        path: "src/app/dynamic-import-reflect-apply.ts",
        source:
          "export {};\nconst serverModule = await import('../lib/supabase/server');\nReflect.apply(serverModule.createSupabaseServerComponentClient, serverModule, []);",
      },
    ];
    const callsites = findPrematureServerComponentClientCallSites([...sources]);

    expect(callsites).toEqual(sources.map(({ path }) => path));
  });

  it("tracks bound aliases read directly from dynamic imports", () => {
    const path = "src/app/dynamic-import-bound-alias.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "export {};\nconst getServerClient = (await import('../lib/supabase/server')).createSupabaseServerComponentClient.bind(null);\nawait getServerClient();",
      },
    ]);

    expect(callsites).toEqual([path]);
  });

  it("detects dynamic imports passed through a then callback", () => {
    const path = "src/app/dynamic-import-then-callback.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "export {};\nawait import('../lib/supabase/server').then((serverModule) => serverModule.createSupabaseServerComponentClient());",
      },
    ]);

    expect(callsites).toEqual([path]);
  });

  it("detects reserved clients destructured in a dynamic import then callback", () => {
    const path = "src/app/dynamic-import-then-destructure.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "export {};\nawait import('../lib/supabase/server').then(({ createSupabaseServerComponentClient: getServerClient }) => getServerClient());",
      },
    ]);

    expect(callsites).toEqual([path]);
  });

  it("does not treat a same-named parameter in another scope as the dynamic client", () => {
    const path = "src/app/dynamic-import-then-shadowing.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "export {};\nawait import('../lib/supabase/server').then(({ createSupabaseServerComponentClient: getServerClient }) => void getServerClient);\nfunction unrelated(getServerClient: () => void) { getServerClient(); }",
      },
    ]);

    expect(callsites).toEqual([]);
  });

  it("detects chained bind calls of the reserved client", () => {
    const path = "src/app/chained-client-bind.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "import { createSupabaseServerComponentClient as getServerClient } from '../lib/supabase/server';\ngetServerClient.bind(null).bind(null)();",
      },
    ]);

    expect(callsites).toEqual([path]);
  });

  it("detects Reflect.apply calls of a bound reserved client", () => {
    const path = "src/app/reflect-apply-bound-client.ts";
    const callsites = findPrematureServerComponentClientCallSites([
      {
        path,
        source:
          "import { createSupabaseServerComponentClient as getServerClient } from '../lib/supabase/server';\nReflect.apply(getServerClient.bind(null), null, []);",
      },
    ]);

    expect(callsites).toEqual([path]);
  });
});
