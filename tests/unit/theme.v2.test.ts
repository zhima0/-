import test from "node:test";
import assert from "node:assert/strict";

import { themeTokens } from "../../src/lib/theme/tokens.ts";

test("exposes v2 cute-anime visual tokens", () => {
  assert.equal(themeTokens.primary, "#4F46E5");
  assert.equal(themeTokens.secondary, "#818CF8");
  assert.equal(themeTokens.cta, "#F97316");
  assert.equal(themeTokens.background, "#EEF2FF");
  assert.equal(themeTokens.textPrimary, "#1E1B4B");
});
