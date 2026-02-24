import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("settings page includes preset management controls", async () => {
  const text = await readFile("d:/sososososo/src/app/settings/page.tsx", "utf8");

  assert.equal(text.includes("data-presets-manager"), true);
  assert.equal(text.includes("name=\"presetName\""), true);
  assert.equal(text.includes("name=\"presetSelect\""), true);
  assert.equal(text.includes("loadRuntimePresetsFromStorage"), true);
  assert.equal(text.includes("saveRuntimePresetsToStorage"), true);
  assert.equal(text.includes("handleSavePreset"), true);
  assert.equal(text.includes("handleLoadPreset"), true);
  assert.equal(text.includes("handleDeletePreset"), true);
});
