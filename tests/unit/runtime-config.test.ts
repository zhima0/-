import test from "node:test";
import assert from "node:assert/strict";

import { mergeRuntimeConfig } from "../../src/lib/config/runtime.ts";

test("request runtime config overrides env and falls back safely", () => {
  const merged = mergeRuntimeConfig(
    {
      mode: "online",
      chatProvider: "gemini",
      geminiApiKey: "client-key"
    },
    {
      CHAT_PROVIDER: "mock",
      GEMINI_API_KEY: "env-key",
      DEMO_MODE: "false"
    }
  );

  assert.equal(merged.mode, "online");
  assert.equal(merged.chatProvider, "gemini");
  assert.equal(merged.geminiApiKey, "client-key");
});

test("env values are used when request config is absent", () => {
  const merged = mergeRuntimeConfig(
    {},
    {
      CHAT_PROVIDER: "deepseek",
      DEEPSEEK_API_KEY: "env-deepseek-key",
      DEMO_MODE: "true"
    }
  );

  assert.equal(merged.mode, "demo");
  assert.equal(merged.chatProvider, "deepseek");
  assert.equal(merged.deepseekApiKey, "env-deepseek-key");
});
