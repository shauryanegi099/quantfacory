import path from "node:path";
import { defineConfig } from "vitest/config";

const alias = { "@": path.resolve(import.meta.dirname) };

export default defineConfig({
  test: {
    projects: [
      { resolve: { alias }, test: { name: "maths", include: ["tests/*.test.ts"], testTimeout: 30_000 } },
      { resolve: { alias }, test: { name: "python", include: ["tests/python/*.test.ts"], testTimeout: 120_000, hookTimeout: 120_000 } },
    ],
  },
});
