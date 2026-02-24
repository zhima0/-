import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("main page includes settings entry and stage tracker", async () => {
  const page = await readFile("d:/sososososo/src/app/page.tsx", "utf8");
  assert.equal(page.includes('href="/settings"'), true);
  assert.equal(page.includes("data-stage-tracker"), true);
});
