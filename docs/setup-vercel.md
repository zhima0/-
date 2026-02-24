# Vercel Setup Guide

## Deploy from CLI

```bash
corepack pnpm install
npx vercel login
npx vercel deploy --prod --yes
```

## Required Env Variables (Vercel Dashboard)

Add these in Project Settings -> Environment Variables:

1. `DEMO_MODE`
2. `NEXT_PUBLIC_DEMO_MODE`
3. `CHAT_PROVIDER`
4. `GEMINI_API_KEY` (if using Gemini)
5. `DEEPSEEK_API_KEY` and optional `DEEPSEEK_BASE_URL`
6. `USE_NOVELAI`, `NOVELAI_API_KEY`, `NOVELAI_IMAGE_ENDPOINT` (if using NovelAI)

## Contest-Safe Profile

Use this for stable judge demos:

1. `DEMO_MODE=true`
2. `NEXT_PUBLIC_DEMO_MODE=true`
3. `CHAT_PROVIDER=mock`
4. `USE_NOVELAI=false`
