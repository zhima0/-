import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("page wires runtimeConfig from storage into analyze/generate/chat requests", async () => {
  const pageText = await readFile("d:/sososososo/src/app/page.tsx", "utf8");
  assert.equal(pageText.includes("loadRuntimeConfigFromStorage"), true);
  assert.equal(pageText.includes('formData.set("runtimeConfig"'), true);
  assert.equal(pageText.includes("runtimeConfig,") || pageText.includes("runtimeConfig }"), true);
});
