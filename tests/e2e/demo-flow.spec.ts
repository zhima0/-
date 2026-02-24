import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";

import { POST as analyzePost } from "../../src/app/api/analyze/route.ts";
import { POST as generateImagePost } from "../../src/app/api/generate-image/route.ts";
import { POST as chatStreamPost } from "../../src/app/api/chat/stream/route.ts";

type SseEvent = {
  type: string;
  data: Record<string, unknown>;
};

async function assertFileExists(filePath: string): Promise<void> {
  await access(filePath, constants.F_OK);
}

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

test("demo flow UI files exist and page includes four stages", async () => {
  await assertFileExists("d:/sososososo/src/components/upload-panel.tsx");
  await assertFileExists("d:/sososososo/src/components/analysis-card.tsx");
  await assertFileExists("d:/sososososo/src/components/persona-card.tsx");
  await assertFileExists("d:/sososososo/src/components/chat-panel.tsx");
  await assertFileExists("d:/sososososo/src/components/evidence-panel.tsx");

  const pageText = await readFile("d:/sososososo/src/app/page.tsx", "utf8");
  assert.equal(pageText.includes('data-stage="upload"'), true);
  assert.equal(pageText.includes('data-stage="analysis"'), true);
  assert.equal(pageText.includes('data-stage="persona"'), true);
  assert.equal(pageText.includes('data-stage="chat"'), true);
});

test("upload -> analyze -> generate -> chat", async () => {
  const analyzeForm = new FormData();
  analyzeForm.set(
    "image",
    new File([new Uint8Array([7, 8, 9])], "butterfly-demo.jpg", { type: "image/jpeg" })
  );

  const analyzeReq = new Request("http://localhost/api/analyze", {
    method: "POST",
    body: analyzeForm
  });
  const analyzeRes = await analyzePost(analyzeReq);
  assert.equal(analyzeRes.status, 200);
  const analysis = (await analyzeRes.json()) as {
    speciesCn: string;
    traits: string[];
    habits: string[];
  };
  assert.equal(typeof analysis.speciesCn, "string");
  assert.equal(Array.isArray(analysis.traits), true);
  assert.equal(Array.isArray(analysis.habits), true);

  const imagePrompt = `anime anthropomorphic ${analysis.speciesCn}, ${analysis.traits.join(", ")}`;
  const imageReq = new Request("http://localhost/api/generate-image", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ imagePrompt })
  });
  const imageRes = await generateImagePost(imageReq);
  assert.equal(imageRes.status, 200);
  const imageData = (await imageRes.json()) as {
    imageUrl?: string;
    imageBase64?: string;
  };
  assert.equal(
    (typeof imageData.imageUrl === "string" && imageData.imageUrl.length > 0) ||
      (typeof imageData.imageBase64 === "string" && imageData.imageBase64.length > 0),
    true
  );

  const chatReq = new Request("http://localhost/api/chat/stream", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      messages: [{ role: "user", content: "说说它的习性" }]
    })
  });
  const chatRes = await chatStreamPost(chatReq);
  assert.equal(chatRes.status, 200);

  const sseRaw = await chatRes.text();
  const events = parseSse(sseRaw);
  assert.equal(events.some((event) => event.type === "chunk"), true);
  assert.equal(events.some((event) => event.type === "done"), true);
});
