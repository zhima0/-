# Insect Anthro Demo

Competition-ready web app for insect image analysis, anime-style anthropomorphic image generation, and role-play science chat.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

Create `.env.local` from `.env.example` and fill secrets:

```bash
cp .env.example .env.local
```

Core switches:
- `DEMO_MODE` / `NEXT_PUBLIC_DEMO_MODE`: enable deterministic offline demo flow.
- `USE_NOVELAI`: use NovelAI image provider instead of mock.
- `CHAT_PROVIDER`: `mock`, `gemini`, or `deepseek`.

## Runtime API Input (`/settings`)

Open `/settings` to input provider selection and API keys without editing code.

- Local settings are saved in browser storage.
- Request-level runtime config has priority over server `.env`.
- If runtime config is empty, server `.env` is used automatically.

## Demo Mode

When `DEMO_MODE=true`, the app can run without external APIs:
- Uses built-in offline insect fixtures.
- Supports one-click replay in UI.
- Keeps output deterministic for judge-facing live demo.

## Failure Fallback Strategy

- Default all providers to mock/offline-safe paths.
- Keep `DEMO_MODE=true` for stage demos with unstable network.
- If remote model calls fail, continue with offline fixture replay and scripted chat.

## GitHub Publishing

Use a public GitHub repository so others can clone and deploy directly.

```bash
git init
git add .
git commit -m "release: insect anthro app"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

## Deployment Docs

- Local deployment: `docs/setup-local.md`
- Vercel deployment: `docs/setup-vercel.md`
- API input guide: `docs/api-input-guide.md`

## Verification

Run targeted checks:

```bash
node --experimental-strip-types tests/unit/docs-delivery.test.ts
node --experimental-strip-types tests/e2e/demo-flow.spec.ts
```

Planned full verification command from project plan:

```bash
pnpm lint && pnpm test && pnpm playwright test
```
