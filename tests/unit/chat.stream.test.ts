import test from "node:test";
import assert from "node:assert/strict";

import { POST } from "../../src/app/api/chat/stream/route.ts";

type SseEvent = {
  type: string;
  data: Record<string, unknown>;
};

function parseSse(raw: string): SseEvent[] {
  const blocks = raw
    .trim()
    .split("\n\n")
    .map((item) => item.trim())
    .filter(Boolean);

  return blocks.map((block) => {
    const lines = block.split("\n");
    const type = lines.find((line) => line.startsWith("event: "))?.slice(7) ?? "";
    const dataRaw = lines.find((line) => line.startsWith("data: "))?.slice(6) ?? "{}";
    return {
      type,
      data: JSON.parse(dataRaw) as Record<string, unknown>
    };
  });
}

test("streams assistant chunks and end event", async () => {
  const req = new Request("http://localhost/api/chat/stream", {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify({
      messages: [{ role: "user", content: "介绍蝴蝶的习性" }]
    })
  });

  const res = await POST(req);
  assert.equal(res.status, 200);
  assert.equal(
    (res.headers.get("content-type") ?? "").startsWith("text/event-stream"),
    true
  );

  const raw = await res.text();
  const events = parseSse(raw);

  const chunkEvent = events.find((event) => event.type === "chunk");
  const doneEvent = events.find((event) => event.type === "done");

  assert.ok(chunkEvent, "chunk event should exist");
  assert.ok(doneEvent, "done event should exist");
  assert.equal(typeof chunkEvent.data.accumulated, "string");
  assert.equal(typeof doneEvent.data.result, "string");
  assert.equal((doneEvent.data.result as string).length > 0, true);
});
