import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("settings page provides provider and api key inputs", async () => {
  const text = await readFile("d:/sososososo/src/app/settings/page.tsx", "utf8");
  assert.equal(text.includes("name=\"chatProvider\""), true);
  assert.equal(text.includes("name=\"geminiApiKey\""), true);
  assert.equal(text.includes("name=\"deepseekApiKey\""), true);
  assert.equal(text.includes("name=\"novelAiApiKey\""), true);
  assert.equal(text.includes("handleExportConfig"), true);
  assert.equal(text.includes("handleImportConfig"), true);
  assert.equal(text.includes("handleTestApiConnection"), true);
  assert.equal(text.includes("/api/health"), true);
});
