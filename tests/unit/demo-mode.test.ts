import test from "node:test";
import assert from "node:assert/strict";

import {
  createDemoPlaybackResult,
  isDemoModeEnabled
} from "../../src/lib/demo/mode.ts";

test("uses offline fixtures when demo mode is enabled", () => {
  assert.equal(isDemoModeEnabled({ DEMO_MODE: "true" }), true);
  assert.equal(isDemoModeEnabled({ NEXT_PUBLIC_DEMO_MODE: "1" }), true);
  assert.equal(isDemoModeEnabled({ DEMO_MODE: "false" }), false);

  const a = createDemoPlaybackResult("butterfly");
  const b = createDemoPlaybackResult("butterfly");
  assert.deepEqual(a, b);
  assert.equal(typeof a.analysis.speciesCn, "string");
  assert.equal(Array.isArray(a.analysis.traits), true);
  assert.equal(typeof a.imageUrl, "string");
  assert.equal(typeof a.systemPrompt, "string");
  assert.equal(typeof a.imagePrompt, "string");
});
