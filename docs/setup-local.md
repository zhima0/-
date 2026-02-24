# Local Setup Guide

## Prerequisites

1. Node.js 20+ (Node 24 tested).
2. `pnpm` available through corepack or global install.

## Steps

```bash
git clone <your-public-repo-url>
cd insect-anthro-demo
cp .env.example .env.local
corepack pnpm install
corepack pnpm dev
```

Open `http://localhost:3000`.

## Recommended First Run

1. Keep demo mode enabled (`DEMO_MODE=true`) to verify UI flow first.
2. Open `/settings` and save provider/API config.
3. Switch to online mode from settings when keys are ready.
