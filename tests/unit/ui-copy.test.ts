import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const ROOT = "d:/sososososo";

test("ui components keep readable Chinese copy and dynamic filename text", async () => {
  const [upload, analysis, persona, chat, evidence] = await Promise.all([
    readFile(`${ROOT}/src/components/upload-panel.tsx`, "utf8"),
    readFile(`${ROOT}/src/components/analysis-card.tsx`, "utf8"),
    readFile(`${ROOT}/src/components/persona-card.tsx`, "utf8"),
    readFile(`${ROOT}/src/components/chat-panel.tsx`, "utf8"),
    readFile(`${ROOT}/src/components/evidence-panel.tsx`, "utf8")
  ]);

  assert.equal(upload.includes("1. 上传昆虫照片"), true);
  assert.equal(upload.includes("已选择：${selectedFileName}"), true);
  assert.equal(upload.includes("请先选择一张昆虫照片"), true);

  assert.equal(analysis.includes("2. 识别结果"), true);
  assert.equal(persona.includes("3. 拟人角色"), true);
  assert.equal(chat.includes("4. 角色对话"), true);
  assert.equal(evidence.includes("证据面板"), true);
});
