# API Providers

This project uses provider adapters so demo flow stays stable while APIs can be switched by env.

## Runtime Config Priority

Provider and key resolution uses this order:

1. Runtime config from `/settings` (request payload).
2. Server `.env` values.
3. Mock/demo fallback.

## Vision

- Current status: mock vision provider only.
- Entry: `src/lib/providers/vision/index.ts`.
- Output: structured insect analysis (`speciesCn`, `traits`, `morphology`, `habits`, `confidence`).
- Runtime key input (if enabled): `geminiApiKey`.

## Image

- Entry: `src/lib/providers/image/index.ts`.
- Switch: `USE_NOVELAI=true` enables NovelAI provider.
- Runtime switch: `imageProvider=novelai`.
- Required secret for NovelAI mode: `NOVELAI_API_KEY`.
- Optional endpoint override: `NOVELAI_IMAGE_ENDPOINT`.
- Default mode: mock image provider for reliable offline/demo behavior.

## Chat

- Entry: `src/lib/providers/chat/index.ts`.
- Switch: `CHAT_PROVIDER=mock|gemini|deepseek`.
- Runtime switch: `chatProvider=mock|gemini|deepseek`.
- `gemini` requires `GEMINI_API_KEY`.
- `deepseek` requires `DEEPSEEK_API_KEY`.
- DeepSeek base URL (optional): `DEEPSEEK_BASE_URL`.
- Default mode: `mock`.

## Recommended Competition Profile

- `DEMO_MODE=true`
- `NEXT_PUBLIC_DEMO_MODE=true`
- `USE_NOVELAI=false`
- `CHAT_PROVIDER=mock`

This profile removes remote dependencies and maximizes deterministic live-demo output.

## End-User API Input Flow

1. Open `/settings`.
2. Select providers for vision/image/chat.
3. Paste API keys.
4. Save settings.
5. Return to `/` and run analysis/generation/chat in online mode.
