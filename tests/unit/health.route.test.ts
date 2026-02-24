import test from "node:test";
import assert from "node:assert/strict";

import { POST } from "../../src/app/api/health/route.ts";

test("health route validates runtime config payload for api-connect test", async () => {
  const req = new Request("http://localhost/api/health", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      runtimeConfig: {
        mode: "online",
        visionProvider: "gemini",
        imageProvider: "novelai",
        chatProvider: "deepseek",
        geminiApiKey: "g-test",
        deepseekApiKey: "d-test",
        novelAiApiKey: "n-test"
      }
    })
  });

  const res = await POST(req);
  assert.equal(res.status, 200);

  const data = (await res.json()) as {
    ok?: boolean;
    mode?: string;
    providers?: Record<string, string>;
    checkedAt?: string;
  };

  assert.equal(data.ok, true);
  assert.equal(data.mode, "online");
  assert.equal(data.providers?.chat, "deepseek");
  assert.equal(typeof data.checkedAt, "string");
});
