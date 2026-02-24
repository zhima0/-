import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";

const ROOT = "d:/sososososo";

async function readText(path: string): Promise<string> {
  await access(path, constants.F_OK);
  return readFile(path, "utf8");
}

test("Task 8 delivery docs include startup, env vars, provider notes, demo script and fallback", async () => {
  const readme = await readText(`${ROOT}/README.md`);
  assert.match(readme, /Quick Start/i);
  assert.match(readme, /npm run dev|pnpm dev/i);
  assert.match(readme, /Environment Variables/i);
  assert.match(readme, /fallback/i);

  const envExample = await readText(`${ROOT}/.env.example`);
  for (const key of [
    "USE_NOVELAI",
    "NOVELAI_API_KEY",
    "NOVELAI_IMAGE_ENDPOINT",
    "CHAT_PROVIDER",
    "GEMINI_API_KEY",
    "DEEPSEEK_API_KEY",
    "DEMO_MODE",
    "NEXT_PUBLIC_DEMO_MODE"
  ]) {
    assert.match(envExample, new RegExp(`^${key}=`, "m"));
  }

  const providersDoc = await readText(`${ROOT}/docs/api-providers.md`);
  assert.match(providersDoc, /Vision/i);
  assert.match(providersDoc, /Image/i);
  assert.match(providersDoc, /Chat/i);
  assert.match(providersDoc, /USE_NOVELAI|CHAT_PROVIDER/);

  const demoScriptDoc = await readText(`${ROOT}/docs/demo-script.md`);
  assert.match(demoScriptDoc, /3-minute/i);
  assert.match(demoScriptDoc, /0:00|00:00/);
  assert.match(demoScriptDoc, /fallback/i);
});
