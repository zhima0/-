# 昆虫拟人科普小程序 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 构建一个独立 Web 小程序，完成昆虫图像识别、拟人形象生成和科普角色对话，并可稳定用于比赛现场演示。

**Architecture:** 使用单体 Next.js（前后端同仓），通过 Provider 适配层连接视觉模型、生图模型和对话模型；前端使用 SSE 显示流式对话，后端用模板引擎动态构建图像/角色提示词。

**Tech Stack:** Next.js 14 + TypeScript + TailwindCSS + Zod + EJS + Vitest + Playwright

---

### Task 1: 初始化项目骨架与主题变量

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `tailwind.config.ts`
- Create: `src/app/globals.css`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/lib/theme/tokens.ts`

**Step 1: 写失败测试（主题 token）**

```ts
// tests/unit/theme.tokens.test.ts
import { themeTokens } from "@/lib/theme/tokens";

it("contains core theme colors from reference", () => {
  expect(themeTokens.textPrimary).toBe("rgba(61, 74, 64, 1)");
  expect(themeTokens.bgSoft).toBe("#f5faf6");
  expect(themeTokens.accent).toBe("#a8c0a0");
});
```

**Step 2: 运行测试并确认失败**

Run: `pnpm vitest tests/unit/theme.tokens.test.ts -r`
Expected: FAIL（模块不存在）

**Step 3: 最小实现**

- 创建 `themeTokens` 常量。
- 在 `globals.css` 写入 CSS 变量映射。

**Step 4: 运行测试确认通过**

Run: `pnpm vitest tests/unit/theme.tokens.test.ts -r`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "chore: scaffold app and theme tokens"
```

### Task 2: 昆虫识别接口（先 Mock 后真模型）

**Files:**
- Create: `src/lib/types/insect.ts`
- Create: `src/lib/providers/vision/types.ts`
- Create: `src/lib/providers/vision/mock-vision.provider.ts`
- Create: `src/lib/providers/vision/index.ts`
- Create: `src/app/api/analyze/route.ts`
- Create: `tests/unit/analyze.route.test.ts`

**Step 1: 写失败测试（上传返回结构化识别结果）**

```ts
// tests/unit/analyze.route.test.ts
it("returns species, traits and habits", async () => {
  // POST /api/analyze with demo image
  // expect JSON has speciesCn, traits[], habits[], confidence
});
```

**Step 2: 运行测试确认失败**

Run: `pnpm vitest tests/unit/analyze.route.test.ts -r`
Expected: FAIL

**Step 3: 最小实现**

- `mock-vision.provider.ts` 固定返回 3 个样例昆虫结果。
- `/api/analyze` 先接入 Mock provider。

**Step 4: 运行测试确认通过**

Run: `pnpm vitest tests/unit/analyze.route.test.ts -r`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add analyze API with mock vision provider"
```

### Task 3: 模板引擎与提示词构建

**Files:**
- Create: `src/lib/templates/image-prompt.ejs`
- Create: `src/lib/templates/role-system.ejs`
- Create: `src/lib/templates/render.ts`
- Create: `src/lib/pipeline/build-persona.ts`
- Create: `tests/unit/template.render.test.ts`

**Step 1: 写失败测试（模板变量注入）**

```ts
it("injects insect traits into image and role prompts", () => {
  // given analysis data
  // expect rendered image prompt includes morphology and color tags
  // expect role prompt includes science facts and speaking style
});
```

**Step 2: 运行测试确认失败**

Run: `pnpm vitest tests/unit/template.render.test.ts -r`
Expected: FAIL

**Step 3: 最小实现**

- 用 EJS `renderFile` 实现模板渲染。
- 生成 `PersonaCard`（roleName/title/systemPrompt/imagePrompt）。

**Step 4: 运行测试确认通过**

Run: `pnpm vitest tests/unit/template.render.test.ts -r`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add EJS-based prompt composer"
```

### Task 4: 生图 Provider（NovelAI 适配）

**Files:**
- Create: `src/lib/providers/image/types.ts`
- Create: `src/lib/providers/image/novelai.provider.ts`
- Create: `src/lib/providers/image/mock-image.provider.ts`
- Create: `src/lib/providers/image/index.ts`
- Create: `src/app/api/generate-image/route.ts`
- Create: `tests/unit/generate-image.route.test.ts`

**Step 1: 写失败测试（返回图片 URL/base64）**

```ts
it("generates anthropomorphic image from prompt", async () => {
  // POST /api/generate-image with imagePrompt
  // expect { imageUrl or imageBase64, provider, latencyMs }
});
```

**Step 2: 运行测试确认失败**

Run: `pnpm vitest tests/unit/generate-image.route.test.ts -r`
Expected: FAIL

**Step 3: 最小实现**

- 先接 Mock image provider。
- NovelAI provider 保留真实请求实现（通过 env 开关启用）。

**Step 4: 运行测试确认通过**

Run: `pnpm vitest tests/unit/generate-image.route.test.ts -r`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add image generation API with provider abstraction"
```

### Task 5: 对话 Provider 与流式 SSE

**Files:**
- Create: `src/lib/providers/chat/types.ts`
- Create: `src/lib/providers/chat/gemini.provider.ts`
- Create: `src/lib/providers/chat/deepseek.provider.ts`
- Create: `src/lib/providers/chat/mock-chat.provider.ts`
- Create: `src/lib/providers/chat/index.ts`
- Create: `src/app/api/chat/stream/route.ts`
- Create: `tests/unit/chat.stream.test.ts`

**Step 1: 写失败测试（SSE 分块输出）**

```ts
it("streams assistant chunks and end event", async () => {
  // connect to /api/chat/stream
  // expect event: chunk ... then event: done
});
```

**Step 2: 运行测试确认失败**

Run: `pnpm vitest tests/unit/chat.stream.test.ts -r`
Expected: FAIL

**Step 3: 最小实现**

- 实现 `text/event-stream` 响应。
- 事件格式：`chunk`, `meta`, `done`, `error`。
- 对齐参考流式事件思想（开始/增量/结束）。

**Step 4: 运行测试确认通过**

Run: `pnpm vitest tests/unit/chat.stream.test.ts -r`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add streaming chat API with SSE"
```

### Task 6: 前端四步演示流程 UI

**Files:**
- Create: `src/components/upload-panel.tsx`
- Create: `src/components/analysis-card.tsx`
- Create: `src/components/persona-card.tsx`
- Create: `src/components/chat-panel.tsx`
- Create: `src/components/evidence-panel.tsx`
- Modify: `src/app/page.tsx`
- Create: `tests/e2e/demo-flow.spec.ts`

**Step 1: 写失败测试（端到端主流程）**

```ts
// Playwright
test("upload -> analyze -> generate -> chat", async ({ page }) => {
  // expect each stage visible and state transitions correct
});
```

**Step 2: 运行测试确认失败**

Run: `pnpm playwright test tests/e2e/demo-flow.spec.ts`
Expected: FAIL

**Step 3: 最小实现**

- 单页四阶段状态机。
- 左主区流程 + 右侧证据面板（关键词/Prompt/参数）。
- 聊天气泡 + 消息级操作按钮（重试、复制、科普要点）。

**Step 4: 运行测试确认通过**

Run: `pnpm playwright test tests/e2e/demo-flow.spec.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "feat: implement end-to-end demo UI flow"
```

### Task 7: 比赛演示模式（稳定性）

**Files:**
- Create: `src/lib/demo/offline-fixtures.ts`
- Create: `src/lib/demo/mode.ts`
- Modify: `src/app/page.tsx`
- Create: `tests/unit/demo-mode.test.ts`

**Step 1: 写失败测试（无网可用）**

```ts
it("uses offline fixtures when demo mode is enabled", () => {
  // expect deterministic outputs without remote API
});
```

**Step 2: 运行测试确认失败**

Run: `pnpm vitest tests/unit/demo-mode.test.ts -r`
Expected: FAIL

**Step 3: 最小实现**

- `DEMO_MODE=true` 时走本地固定样例。
- 提供“一键回放”按钮。

**Step 4: 运行测试确认通过**

Run: `pnpm vitest tests/unit/demo-mode.test.ts -r`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add offline demo mode for competition reliability"
```

### Task 8: 文档与交付

**Files:**
- Create: `README.md`
- Create: `.env.example`
- Create: `docs/api-providers.md`
- Create: `docs/demo-script.md`

**Step 1: 写最小验收清单**

- 启动命令
- 环境变量
- 演示脚本（3 分钟版）
- 失败降级策略

**Step 2: 运行全量验证**

Run: `pnpm lint && pnpm test && pnpm playwright test`
Expected: 全绿

**Step 3: Commit**

```bash
git add .
git commit -m "docs: add setup and competition demo playbook"
```

## 给你的“指挥 Codex”固定模板

每次只发一个阶段，避免上下文漂移。可直接复制：

```text
你现在执行 docs/plans/2026-02-24-insect-anthro.md 的 Task N。
要求：
1) 先复述目标与将修改的文件。
2) 严格先写测试再实现（TDD）。
3) 完成后运行对应测试并贴出结果摘要。
4) 输出：变更文件列表、关键代码说明、下一步风险。
5) 不做 Task N+1 的内容。
```

## 上下文记忆策略（强制）

每次阶段结束，让 Codex 额外更新：

- `docs/session-log.md`：本阶段做了什么、为什么、剩余问题。
- `docs/decision-log.md`：API 选择与参数决策（含日期）。
- `docs/prompt-templates.md`：当前模板版本与变量字典。

