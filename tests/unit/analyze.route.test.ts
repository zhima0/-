import test from "node:test";
import assert from "node:assert/strict";

import { POST } from "../../src/app/api/analyze/route.ts";

test("returns species, traits and habits", async () => {
  const formData = new FormData();
  formData.set(
    "image",
    new File([new Uint8Array([1, 2, 3])], "demo-insect.jpg", {
      type: "image/jpeg"
    })
  );

  const req = new Request("http://localhost/api/analyze", {
    method: "POST",
    body: formData
  });

  const res = await POST(req);
  assert.equal(res.status, 200);

  const data = await res.json();
  assert.equal(typeof data.speciesCn, "string");
  assert.equal(Array.isArray(data.traits), true);
  assert.equal(Array.isArray(data.habits), true);
  assert.equal(typeof data.confidence, "number");
});
