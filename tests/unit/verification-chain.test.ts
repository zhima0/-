import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";

const ROOT = "d:/sososososo";

async function readJson<T>(path: string): Promise<T> {
  const text = await readFile(path, "utf8");
  return JSON.parse(text) as T;
}

test("package verification chain includes lint/test/playwright scripts and deps", async () => {
  const pkg = await readJson<{
    scripts?: Record<string, string>;
    devDependencies?: Record<string, string>;
  }>(`${ROOT}/package.json`);

  assert.equal(typeof pkg.scripts?.lint, "string");
  assert.equal(typeof pkg.scripts?.test, "string");
  assert.equal(typeof pkg.scripts?.playwright, "string");
  assert.equal(/\bpnpm run\b/i.test(pkg.scripts?.test ?? ""), false);
  assert.equal(typeof pkg.devDependencies?.["@playwright/test"], "string");

  await access(`${ROOT}/playwright.config.ts`, constants.F_OK);
  await access(`${ROOT}/tests/playwright/smoke.spec.ts`, constants.F_OK);
});
