import test from "node:test";
import assert from "node:assert/strict";

import { POST as chatPost } from "../../src/app/api/chat/stream/route.ts";

test("chat route accepts runtimeConfig and returns selected provider in meta", async () => {
  const req = new Request("http://localhost/api/chat/stream", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      runtimeConfig: { chatProvider: "deepseek" },
      messages: [{ role: "user", content: "hello" }]
    })
  });

  const res = await chatPost(req);
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.equal(text.includes("\"provider\":\"deepseek\""), true);
});
