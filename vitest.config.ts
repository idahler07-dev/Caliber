import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests for engines (fit, scoring, deadlines) and small components.
// Engines run in Node; a component test opts into jsdom with
// `// @vitest-environment jsdom` at its top.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "tests/unit/**/*.test.{ts,tsx}"],
    environment: "node",
    passWithNoTests: true,
  },
});
