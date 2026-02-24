# Insect Anthro Demo
[![Build Passing](https://img.shields.io/badge/Build-Passing-brightgreen)](https://github.com/zhima0/-)
[![Vercel Live](https://img.shields.io/website?url=https%3A%2F%2Fsososososo.vercel.app&label=Vercel%20Live&logo=vercel)](https://sososososo.vercel.app)

## Vision
利用生成式 AI 降低昆虫分类学门槛，让科普更有趣。  
本项目面向学校 AI 创造类比赛，强调“可解释、可演示、可复现”的现场体验。

## Workflow
`实拍图上传 -> 视觉特征 JSON -> 二次元拟人化 -> 习性对话`

1. 用户上传昆虫实拍图。
2. 视觉模型提取物种、形态、习性等结构化特征（JSON）。
3. 基于特征模板生成拟人化提示词，调用生图模型生成二次元角色。
4. 进入角色科普对话，结合昆虫习性进行互动讲解。

## One-Click Deploy
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/zhima0/-)

## GitHub
Source repository: `https://github.com/zhima0/-`

### Local Run
```bash
corepack pnpm install
corepack pnpm dev
```

打开 `http://localhost:3000`。

### Runtime API Input
在 `/settings` 页面可直接输入 API 与模型配置：
- 支持导出/导入配置。
- 支持多套 API 预设保存、加载、删除。
- 支持 `测试 API 连接` 进行赛前自检。

## Quick Start
```bash
corepack pnpm install
corepack pnpm dev
```

## Environment Variables
复制 `.env.example` 为 `.env.local`，并按需填写 `GEMINI_API_KEY` / `DEEPSEEK_API_KEY` / `NOVELAI_API_KEY`。

## Fallback Strategy
- 网络或第三方 API 异常时，切回 `DEMO_MODE=true` 的离线演示路径。
- 演示中优先保证流程连续性（识别、拟人化、对话可回放），避免现场中断。

### Verification
```bash
corepack pnpm lint
corepack pnpm test
corepack pnpm playwright test
```
