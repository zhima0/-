# 昆虫拟人科普小程序 设计文档

## 1. 项目目标

为学校 AI 创造比赛构建一个独立 Web 小程序（不依赖 SillyTavern），实现：

1. 用户上传昆虫照片。
2. 视觉模型识别昆虫种类与特征关键词。
3. 基于特征自动生成“二次元娘化”形象图。
4. 进入角色对话，AI 以该昆虫拟人角色进行科普互动。

核心要求：

- 可现场稳定演示（评委面前可控、可解释、可复现）。
- 架构支持多模型切换（Gemini/DeepSeek/NovelAI 等）。
- 借鉴参考项目逻辑，但代码完全独立、纯净。

## 2. 参考逻辑提炼（已阅读）

### 2.1 来自 `full_project_code.txt`

- 流式生成核心模式：会话状态 + 事件总线 + 增量文本回调 + 完成事件。
- Message Preview 思路：请求拦截/尾部事件监听/调试可视化。
- Message Toolbar 思路：按消息挂载可扩展按钮区（左/右区 + 去重组件注册）。

可迁移点：

- 我们采用独立 SSE 流式接口 + 前端逐字渲染。
- 为每条聊天消息预留工具栏（播放语音、重生成、查看科普来源）。

### 2.2 来自 `酒馆助手脚本-生图助手-手动更新v45.3.1.json`

- 提示词块提取：正则抽取块、去标记、去 URL、顺序索引。
- 异步生图：队列化执行、失败重试、结果回写、状态机（isStreaming/isGenerating）。
- 多 API 预设：baseUrl/apiKey/model/temperature/topP 等参数化配置。
- 事件驱动：生成开始/流式 token/生成结束三段式处理。

可迁移点：

- 我们采用“分析 -> 生图 -> 对话”三阶段状态机，避免 UI 卡顿。
- 生图请求采用统一适配器，先 NovelAI，后续可热插拔。

### 2.3 来自 `提示词语法.txt`

- EJS 模板思想：`<% ... %>` 控制逻辑，`<%- ... %>` 变量注入。
- Prompt Injection 思路：在不同位置插入系统/用户/角色提示。

可迁移点：

- 我们使用 EJS 或 ES 模板字符串，分别维护：
  - `imagePromptTemplate`（生图提示词模板）
  - `roleSystemPromptTemplate`（拟人角色系统设定模板）

### 2.4 来自 `蝶_雨露倾珠_PC端.json`

已提取可复用主色：

- `main_text_color`: `rgba(61, 74, 64, 1)`
- `quote_text_color`: `rgba(143, 152, 141, 1)`
- `background`: `#f5faf6` / `#f5faf8`
- `accent`: `#a8c0a0`
- `text`: `#3a514b`, `#4a5c4a`

### 2.5 来自 `Ny-Gemini-1.3.8-pro 内置Sigon智能引擎.json`

可参考参数基线：

- `temperature: 1.15`
- `top_p: 1`
- `top_k: 200`
- `frequency_penalty: 0.3`
- `presence_penalty: 0.2`
- `stream_openai: true`
- `show_thoughts: true`
- `reasoning_effort: "auto"`

说明：比赛场景建议先用更稳的参数（temperature 0.7~0.9）保证回答稳定。

## 3. 方案对比（2~3个）

### 方案 A：单体 Next.js（推荐）

- 前后端同仓（App Router + API Routes）。
- SSE 流式聊天、文件上传、模型调用都在同项目内。
- 优点：部署与演示最简单、维护成本最低。
- 缺点：服务端职责较重。

### 方案 B：前后端分离（React + FastAPI/Node）

- 前端纯展示，后端独立编排 AI 流程。
- 优点：模块边界清晰，后端可扩展性强。
- 缺点：部署复杂度更高，比赛现场风险更高。

### 方案 C：纯前端直连 API（不推荐）

- 前端直接调用各家模型 API。
- 优点：开发快。
- 缺点：密钥暴露风险高、错误恢复弱、不适合比赛演示。

推荐结论：采用方案 A，先保证演示稳定，再做扩展。

## 4. 目标架构

### 4.1 模块划分

- `Upload & Analyze`：上传图片并识别昆虫特征。
- `Prompt Composer`：把识别结果注入 EJS 模板。
- `Image Generator`：调用 NovelAI 生成拟人图。
- `Role Chat`：基于角色系统提示进行流式对话。
- `Session Store`：管理一次演示会话的状态与历史。

### 4.2 统一 Provider 适配层

- `VisionProvider`：Gemini/DeepSeek-VL 任选。
- `ImageProvider`：NovelAI（主）+ 备用 provider。
- `ChatProvider`：Gemini/DeepSeek/OpenAI 兼容。

每个 provider 统一接口，支持热切换，不改业务流程。

### 4.3 数据流

1. 前端上传图片 -> `/api/analyze`
2. 后端返回结构化识别结果（种类、特征、习性、置信度）
3. 后端生成 `imagePrompt` + `roleSystemPrompt`
4. 前端点击“生成角色图” -> `/api/generate-image`
5. 返回角色图后进入聊天页 -> `/api/chat/stream`（SSE）

## 5. 关键数据结构

```ts
type InsectAnalysis = {
  speciesCn: string;
  speciesEn?: string;
  confidence: number;
  traits: string[];
  morphology: string[];
  habits: string[];
  safetyNotes?: string[];
};

type PersonaCard = {
  roleName: string;
  title: string;
  catchphrase: string;
  scienceFacts: string[];
  systemPrompt: string;
  imagePrompt: string;
};
```

## 6. 评委演示优先设计

- 一键 Demo 流程：`上传 -> 识别 -> 生成 -> 对话` 全程可见进度条。
- 提供“离线演示模式”：
  - 无网/限网时直接回放 3 组预置样例（蝴蝶、蜜蜂、甲虫）。
  - 保障现场必成功。
- 提供“证据面板”：
  - 显示识别出的关键词、最终生图 prompt、当前模型参数。
  - 增强可解释性。

## 7. 风险与规避

- API 不稳定：加超时、重试、备用 provider。
- 生图耗时：先展示“角色设定卡”再异步出图。
- 输出不稳：比赛模式锁定参数与模板，减少随机性。
- 内容合规：默认启用校园友好内容策略，禁用成人向模板。

## 8. UI 方向（沿用主题风格）

- 主背景：`#f5faf6`
- 主文字：`rgba(61, 74, 64, 1)`
- 强调色：`#a8c0a0`
- 卡片阴影：`rgba(0, 0, 0, 0.08~0.15)`
- 组件：上传卡、识别结果卡、角色卡、聊天气泡、右侧证据面板

## 9. 交付里程碑

- M1：可上传并识别（含 mock）。
- M2：可生成角色设定与生图 prompt。
- M3：NovelAI 出图 + 聊天流式对话。
- M4：比赛演示模式（离线样例 + 一键流程 + 证据面板）。

