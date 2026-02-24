import { defineConfig } from "@playwright/test";

const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default defineConfig({
  testDir: "./tests/playwright",
  outputDir: `./test-results-${runId}`,
  fullyParallel: false,
  workers: 1,
  reporter: "line"
});
