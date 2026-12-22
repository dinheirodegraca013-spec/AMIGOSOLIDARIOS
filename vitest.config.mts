import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    {
      name: "sigs-vitest-server-only-marker",
      enforce: "pre",
      resolveId(id) {
        return id === "server-only" ? "\\0sigs-vitest-server-only" : null;
      },
      load(id) {
        if (id === "\\0sigs-vitest-server-only") return "export {};";
      },
    },
  ],
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
