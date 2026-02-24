import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("main page integrates demo control panel and quick chat prompts", async () => {
  const [pageText, chatText] = await Promise.all([
    readFile("d:/sososososo/src/app/page.tsx", "utf8"),
    readFile("d:/sososososo/src/components/chat-panel.tsx", "utf8")
  ]);

  assert.equal(pageText.includes("DemoControlPanel"), true);
  assert.equal(pageText.includes("onAdvance={handleAdvanceStage}"), true);
  assert.equal(pageText.includes("onQuickPrompt={handleQuickPrompt}"), true);
  assert.equal(chatText.includes("data-quick-prompts"), true);
  assert.equal(chatText.includes("onQuickPrompt"), true);
});
