import test from "node:test";
import assert from "node:assert/strict";

import { POST } from "../../src/app/api/generate-image/route.ts";

test("generates anthropomorphic image from prompt", async () => {
  const req = new Request("http://localhost/api/generate-image", {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify({
      imagePrompt: "anime insect princess, emerald wings"
    })
  });

  const res = await POST(req);
  assert.equal(res.status, 200);

  const data = await res.json();
  assert.equal(typeof data.provider, "string");
  assert.equal(typeof data.latencyMs, "number");

  const hasImageUrl = typeof data.imageUrl === "string" && data.imageUrl.length > 0;
  const hasImageBase64 =
    typeof data.imageBase64 === "string" && data.imageBase64.length > 0;
  assert.equal(hasImageUrl || hasImageBase64, true);
});
