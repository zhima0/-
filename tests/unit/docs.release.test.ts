import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";

const ROOT = "d:/sososososo";

async function exists(path: string): Promise<boolean> {
  try {
    await access(path, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

test("release docs include github sharing and api input setup", async () => {
  const readme = await readFile(`${ROOT}/README.md`, "utf8");
  assert.equal(readme.includes("GitHub"), true);
  assert.equal(readme.includes("/settings"), true);

  assert.equal(await exists(`${ROOT}/docs/setup-local.md`), true);
  assert.equal(await exists(`${ROOT}/docs/setup-vercel.md`), true);
  assert.equal(await exists(`${ROOT}/docs/api-input-guide.md`), true);
});
