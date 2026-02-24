import test from "node:test";
import assert from "node:assert/strict";

import type { InsectAnalysis } from "../../src/lib/types/insect.ts";
import { buildPersona } from "../../src/lib/pipeline/build-persona.ts";

test("injects insect traits into image and role prompts", async () => {
  const analysis: InsectAnalysis = {
    speciesCn: "Jade Butterfly",
    confidence: 0.94,
    traits: ["emerald wings", "glimmering scales"],
    morphology: ["wide wing span", "tail-like hindwing"],
    habits: ["active at daytime", "visits flowers often"]
  };

  const card = await buildPersona(analysis);

  assert.equal(typeof card.imagePrompt, "string");
  assert.equal(typeof card.systemPrompt, "string");

  assert.equal(card.imagePrompt.includes("emerald wings"), true);
  assert.equal(card.imagePrompt.includes("tail-like hindwing"), true);
  assert.equal(card.systemPrompt.includes("visits flowers often"), true);
  assert.equal(card.systemPrompt.includes(card.roleName), true);
});
