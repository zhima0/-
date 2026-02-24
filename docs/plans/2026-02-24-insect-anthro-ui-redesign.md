# Insect Anthro UI Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign the app UI to a cute anthropomorphic contest style, add dual-mode API config input, and make the project public-deploy friendly.

**Architecture:** Keep the existing Next.js monolith and provider abstractions, then add a runtime-config layer used by both frontend settings and backend routes. UI changes are incremental and stage-safe: each task preserves the 4-step flow and demo-mode reliability. Delivery is TDD-first with isolated tests per capability and full-gate verification after each milestone.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Node test runner (`node:test`), Playwright, Vercel, GitHub.

**Execution discipline:** Follow `@superpowers/test-driven-development` and `@superpowers/verification-before-completion` for every task.

---

### Task 1: Visual System V2 (Theme Tokens + Global Styles)

**Files:**
- Create: `tests/unit/theme.v2.test.ts`
- Modify: `src/lib/theme/tokens.ts`
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`

**Step 1: Write the failing test**

```ts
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
```

**Step 2: Run test to verify it fails**

Run: `node --experimental-strip-types tests/unit/theme.v2.test.ts`  
Expected: FAIL because `themeTokens.primary` and other V2 keys do not exist.

**Step 3: Write minimal implementation**

```ts
// src/lib/theme/tokens.ts
export const themeTokens = {
  primary: "#4F46E5",
  secondary: "#818CF8",
  cta: "#F97316",
  background: "#EEF2FF",
  textPrimary: "#1E1B4B"
} as const;
```

```css
/* src/app/globals.css */
:root {
  --color-primary: #4F46E5;
  --color-secondary: #818CF8;
  --color-cta: #F97316;
  --color-bg: #EEF2FF;
  --color-text-primary: #1E1B4B;
}
```

**Step 4: Run test to verify it passes**

Run: `node --experimental-strip-types tests/unit/theme.v2.test.ts`  
Expected: PASS.

**Step 5: Commit**

```bash
git add tests/unit/theme.v2.test.ts src/lib/theme/tokens.ts src/app/globals.css src/app/layout.tsx
git commit -m "feat: add v2 cute-anime visual tokens and base styles"
```

### Task 2: Runtime Config Core (Schema + Merge + Storage)

**Files:**
- Create: `src/lib/config/runtime.ts`
- Create: `src/lib/config/storage.ts`
- Create: `tests/unit/runtime-config.test.ts`

**Step 1: Write the failing test**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { mergeRuntimeConfig } from "../../src/lib/config/runtime.ts";

test("request runtime config overrides env and falls back safely", () => {
  const merged = mergeRuntimeConfig(
    { chatProvider: "gemini", geminiApiKey: "client-key" },
    { CHAT_PROVIDER: "mock", GEMINI_API_KEY: "env-key" }
  );
  assert.equal(merged.chatProvider, "gemini");
  assert.equal(merged.geminiApiKey, "client-key");
});
```

**Step 2: Run test to verify it fails**

Run: `node --experimental-strip-types tests/unit/runtime-config.test.ts`  
Expected: FAIL because runtime config module is missing.

**Step 3: Write minimal implementation**

```ts
// src/lib/config/runtime.ts
export function mergeRuntimeConfig(requestConfig: Record<string, unknown>, env: Record<string, string | undefined>) {
  return {
    chatProvider: (requestConfig.chatProvider as string) || env.CHAT_PROVIDER || "mock",
    geminiApiKey: (requestConfig.geminiApiKey as string) || env.GEMINI_API_KEY || ""
  };
}
```

```ts
// src/lib/config/storage.ts
export const SETTINGS_STORAGE_KEY = "insect-anthro-settings-v1";
```

**Step 4: Run test to verify it passes**

Run: `node --experimental-strip-types tests/unit/runtime-config.test.ts`  
Expected: PASS.

**Step 5: Commit**

```bash
git add src/lib/config/runtime.ts src/lib/config/storage.ts tests/unit/runtime-config.test.ts
git commit -m "feat: add runtime config merge core"
```

### Task 3: Settings Page and Local Config UX

**Files:**
- Create: `src/app/settings/page.tsx`
- Create: `src/components/settings/provider-select.tsx`
- Create: `src/components/settings/api-fields.tsx`
- Create: `tests/unit/settings-page.test.ts`
- Modify: `src/app/page.tsx`

**Step 1: Write the failing test**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("settings page provides provider and api key inputs", async () => {
  const text = await readFile("d:/sososososo/src/app/settings/page.tsx", "utf8");
  assert.equal(text.includes("name=\"chatProvider\""), true);
  assert.equal(text.includes("name=\"geminiApiKey\""), true);
  assert.equal(text.includes("name=\"deepseekApiKey\""), true);
  assert.equal(text.includes("name=\"novelAiApiKey\""), true);
});
```

**Step 2: Run test to verify it fails**

Run: `node --experimental-strip-types tests/unit/settings-page.test.ts`  
Expected: FAIL because `/settings` page does not exist.

**Step 3: Write minimal implementation**

```tsx
// src/app/settings/page.tsx
export default function SettingsPage() {
  return (
    <form>
      <select name="chatProvider" />
      <input name="geminiApiKey" />
      <input name="deepseekApiKey" />
      <input name="novelAiApiKey" />
    </form>
  );
}
```

**Step 4: Run test to verify it passes**

Run: `node --experimental-strip-types tests/unit/settings-page.test.ts`  
Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/settings/page.tsx src/components/settings/provider-select.tsx src/components/settings/api-fields.tsx tests/unit/settings-page.test.ts src/app/page.tsx
git commit -m "feat: add settings page for provider and api input"
```

### Task 4: Route and Provider Runtime Config Integration

**Files:**
- Modify: `src/lib/providers/vision/index.ts`
- Modify: `src/lib/providers/image/index.ts`
- Modify: `src/lib/providers/chat/index.ts`
- Modify: `src/app/api/analyze/route.ts`
- Modify: `src/app/api/generate-image/route.ts`
- Modify: `src/app/api/chat/stream/route.ts`
- Create: `tests/unit/route.runtime-config.test.ts`

**Step 1: Write the failing test**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { POST as chatPost } from "../../src/app/api/chat/stream/route.ts";

test("chat route accepts runtimeConfig and returns selected provider in meta", async () => {
  const req = new Request("http://localhost/api/chat/stream", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      runtimeConfig: { chatProvider: "mock" },
      messages: [{ role: "user", content: "hello" }]
    })
  });
  const res = await chatPost(req);
  const text = await res.text();
  assert.equal(text.includes("\"provider\":\"mock\""), true);
});
```

**Step 2: Run test to verify it fails**

Run: `node --experimental-strip-types tests/unit/route.runtime-config.test.ts`  
Expected: FAIL because `runtimeConfig` is ignored in routes/providers.

**Step 3: Write minimal implementation**

```ts
// src/lib/providers/chat/index.ts
export function getChatProvider(runtimeConfig?: { chatProvider?: string }): ChatProvider {
  const provider = String(runtimeConfig?.chatProvider ?? process.env.CHAT_PROVIDER ?? "mock").toLowerCase();
  // existing branching...
}
```

```ts
// src/app/api/chat/stream/route.ts
const provider = getChatProvider(
  body && typeof body === "object" ? (body as { runtimeConfig?: { chatProvider?: string } }).runtimeConfig : undefined
);
```

**Step 4: Run test to verify it passes**

Run: `node --experimental-strip-types tests/unit/route.runtime-config.test.ts`  
Expected: PASS.

**Step 5: Commit**

```bash
git add src/lib/providers/vision/index.ts src/lib/providers/image/index.ts src/lib/providers/chat/index.ts src/app/api/analyze/route.ts src/app/api/generate-image/route.ts src/app/api/chat/stream/route.ts tests/unit/route.runtime-config.test.ts
git commit -m "feat: wire runtime config through provider resolution"
```

### Task 5: Online Chat Providers (Gemini + DeepSeek Minimal Usable Paths)

**Files:**
- Modify: `src/lib/providers/chat/gemini.provider.ts`
- Modify: `src/lib/providers/chat/deepseek.provider.ts`
- Modify: `src/lib/providers/chat/types.ts`
- Create: `tests/unit/chat.online-provider.test.ts`

**Step 1: Write the failing test**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { DeepseekChatProvider } from "../../src/lib/providers/chat/deepseek.provider.ts";

test("deepseek provider yields at least one assistant chunk", async () => {
  const provider = new DeepseekChatProvider({ apiKey: "test-key", baseUrl: "https://api.deepseek.com" });
  const iterator = provider.stream({ messages: [{ role: "user", content: "hi" }] });
  const first = await iterator.next();
  assert.equal(typeof first.value, "string");
});
```

**Step 2: Run test to verify it fails**

Run: `node --experimental-strip-types tests/unit/chat.online-provider.test.ts`  
Expected: FAIL because providers are not wired (currently throw "not wired").

**Step 3: Write minimal implementation**

```ts
// deepseek.provider.ts (non-stream fallback to single chunk)
const response = await fetch(`${baseUrl}/chat/completions`, { method: "POST", ... });
const text = extractAssistantText(await response.json());
yield text;
```

```ts
// gemini.provider.ts (single chunk from generateContent)
const response = await fetch(`https://generativelanguage.googleapis.com/...`, { method: "POST", ... });
const text = extractGeminiText(await response.json());
yield text;
```

**Step 4: Run test to verify it passes**

Run: `node --experimental-strip-types tests/unit/chat.online-provider.test.ts`  
Expected: PASS.

**Step 5: Commit**

```bash
git add src/lib/providers/chat/gemini.provider.ts src/lib/providers/chat/deepseek.provider.ts src/lib/providers/chat/types.ts tests/unit/chat.online-provider.test.ts
git commit -m "feat: implement minimal online chat provider paths"
```

### Task 6: Main Page UI Redesign (Hero, Tracker, Stage Panels, Evidence)

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/components/upload-panel.tsx`
- Modify: `src/components/analysis-card.tsx`
- Modify: `src/components/persona-card.tsx`
- Modify: `src/components/chat-panel.tsx`
- Modify: `src/components/evidence-panel.tsx`
- Create: `tests/e2e/ui-redesign-flow.spec.ts`

**Step 1: Write the failing test**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("main page includes settings entry and stage tracker", async () => {
  const page = await readFile("d:/sososososo/src/app/page.tsx", "utf8");
  assert.equal(page.includes('href="/settings"'), true);
  assert.equal(page.includes("data-stage-tracker"), true);
});
```

**Step 2: Run test to verify it fails**

Run: `node --experimental-strip-types tests/e2e/ui-redesign-flow.spec.ts`  
Expected: FAIL because redesigned anchors/tracker markers do not exist yet.

**Step 3: Write minimal implementation**

```tsx
// page.tsx excerpt
<a href="/settings">Settings</a>
<section data-stage-tracker>{/* stage badges */}</section>
```

Then progressively move inline styles to class-based themed layout while preserving existing stage logic.

**Step 4: Run test to verify it passes**

Run: `node --experimental-strip-types tests/e2e/ui-redesign-flow.spec.ts`  
Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/page.tsx src/components/upload-panel.tsx src/components/analysis-card.tsx src/components/persona-card.tsx src/components/chat-panel.tsx src/components/evidence-panel.tsx tests/e2e/ui-redesign-flow.spec.ts
git commit -m "feat: redesign main demo page with cute anthropomorphic visual system"
```

### Task 7: Public Deploy and API Input Documentation

**Files:**
- Modify: `README.md`
- Modify: `.env.example`
- Modify: `docs/api-providers.md`
- Create: `docs/setup-local.md`
- Create: `docs/setup-vercel.md`
- Create: `docs/api-input-guide.md`
- Create: `tests/unit/docs.release.test.ts`

**Step 1: Write the failing test**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("release docs include github sharing and api input steps", async () => {
  const readme = await readFile("d:/sososososo/README.md", "utf8");
  assert.equal(readme.includes("GitHub"), true);
  assert.equal(readme.includes("API"), true);
});
```

**Step 2: Run test to verify it fails**

Run: `node --experimental-strip-types tests/unit/docs.release.test.ts`  
Expected: FAIL because docs are missing GitHub publish/API input detail.

**Step 3: Write minimal implementation**

```md
## GitHub Publishing
1. git init
2. git remote add origin ...
3. git push -u origin main
```

```md
## API Input Guide
1. Open /settings
2. Select provider
3. Paste key and save
4. Validate and run online mode
```

**Step 4: Run test to verify it passes**

Run: `node --experimental-strip-types tests/unit/docs.release.test.ts`  
Expected: PASS.

**Step 5: Commit**

```bash
git add README.md .env.example docs/api-providers.md docs/setup-local.md docs/setup-vercel.md docs/api-input-guide.md tests/unit/docs.release.test.ts
git commit -m "docs: add public github and api input deployment guides"
```

### Task 8: Full Verification and Release Handoff

**Files:**
- Modify as needed from previous tasks only

**Step 1: Run full verification gate**

Run: `pnpm lint && pnpm test && pnpm playwright test`  
Expected: all PASS.

**Step 2: Record release evidence**

Capture:
- lint success
- unit/e2e summary
- playwright summary
- final deploy URL

**Step 3: Validate Vercel production mode**

Run: `vercel deploy --prod --yes` (or `npx vercel deploy --prod --yes`)  
Expected: production URL returned.

**Step 4: Validate public clone path manually**

Run:
- `git clone <public-repo>`
- `cp .env.example .env.local`
- `pnpm install && pnpm dev`

Expected: app boots and demo mode works.

**Step 5: Commit release notes**

```bash
git add .
git commit -m "release: complete ui redesign and api-config deployment workflow"
```

