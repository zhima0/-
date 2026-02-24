# API Input Guide

## Goal

Allow end users to run online providers without editing code.

## Steps

1. Open `http://localhost:3000/settings`.
2. Choose providers:
   - Vision provider
   - Image provider
   - Chat provider
3. Paste API keys:
   - Gemini key
   - DeepSeek key
   - NovelAI key and endpoint
4. Click `保存设置`.
5. (Recommended) Click `测试 API 连接` to verify readiness.
6. Return to `/` and run the normal flow.

## Backup and Migration

1. Click `导出配置` to download `insect-anthro-settings.json`.
2. On another device/browser, click `导入配置` and select that file.
3. Re-run `测试 API 连接` before the live demo.

## Preset Profiles

1. Enter a profile name in `API 预设`.
2. Click `保存为预设` to snapshot current provider/key setup.
3. Use dropdown + `加载预设` to switch quickly in live demos.
4. Use `删除预设` to clean outdated profiles.

## Behavior

1. Runtime config from settings is attached to analyze/generate/chat requests.
2. If a field is empty, backend falls back to `.env` values.
3. Health check route (`/api/health`) validates key presence for selected online providers.

## Notes

1. Settings are saved to browser local storage and are not committed to git.
2. Protect exported JSON because it may contain API keys.
3. Use `.env` for team deployment and Vercel production secrets.
