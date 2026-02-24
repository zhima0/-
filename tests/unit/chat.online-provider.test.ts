import test from "node:test";
import assert from "node:assert/strict";

import { DeepseekChatProvider } from "../../src/lib/providers/chat/deepseek.provider.ts";
import { GeminiChatProvider } from "../../src/lib/providers/chat/gemini.provider.ts";

test("deepseek provider yields at least one assistant chunk", async () => {
  const originalFetch = globalThis.fetch;
  let capturedUrl = "";

  globalThis.fetch = (async (url: string | URL) => {
    capturedUrl = String(url);
    return new Response(
      JSON.stringify({
        choices: [{ message: { content: "deepseek says hi" } }]
      }),
      {
        status: 200,
        headers: { "content-type": "application/json" }
      }
    );
  }) as typeof fetch;

  try {
    const provider = new DeepseekChatProvider({
      apiKey: "test-key",
      baseUrl: "https://api.deepseek.com"
    });

    const chunks: string[] = [];
    for await (const chunk of provider.stream({
      messages: [{ role: "user", content: "hi" }]
    })) {
      chunks.push(chunk);
    }

    assert.equal(capturedUrl.includes("/chat/completions"), true);
    assert.equal(chunks.length > 0, true);
    assert.equal(typeof chunks[0], "string");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("gemini provider yields at least one assistant chunk", async () => {
  const originalFetch = globalThis.fetch;
  let capturedUrl = "";

  globalThis.fetch = (async (url: string | URL) => {
    capturedUrl = String(url);
    return new Response(
      JSON.stringify({
        candidates: [
          {
            content: {
              parts: [{ text: "gemini says hi" }]
            }
          }
        ]
      }),
      {
        status: 200,
        headers: { "content-type": "application/json" }
      }
    );
  }) as typeof fetch;

  try {
    const provider = new GeminiChatProvider({ apiKey: "test-key" });

    const chunks: string[] = [];
    for await (const chunk of provider.stream({
      model: "gemini-1.5-flash",
      messages: [{ role: "user", content: "hello" }]
    })) {
      chunks.push(chunk);
    }

    assert.equal(capturedUrl.includes("generateContent"), true);
    assert.equal(chunks.length > 0, true);
    assert.equal(typeof chunks[0], "string");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
