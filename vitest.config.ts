import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: [
      "motor/test/**/*.test.ts",
      "avaliacao/test/**/*.test.ts",
      "api/test/**/*.test.ts",
      "site/test/**/*.test.ts",
    ],
  },
});
