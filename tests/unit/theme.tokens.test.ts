import test from "node:test";
import assert from "node:assert/strict";

import { themeTokens } from "../../src/lib/theme/tokens.ts";

test("contains core theme colors from v2 design", () => {
  assert.equal(themeTokens.textPrimary, "#1E1B4B");
  assert.equal(themeTokens.bgSoft, "#EEF2FF");
  assert.equal(themeTokens.accent, "#F97316");
});
