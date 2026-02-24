import { mergeRuntimeConfig } from "../../../lib/config/runtime.ts";

export async function POST(request: Request) {
  let body: unknown = {};

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const runtimeConfig = mergeRuntimeConfig(
    body && typeof body === "object" && "runtimeConfig" in body
      ? ((body as { runtimeConfig?: Record<string, unknown> }).runtimeConfig ?? {})
      : {}
  );

  const issues: string[] = [];

  if (runtimeConfig.mode === "online") {
    if (runtimeConfig.visionProvider === "gemini" && !runtimeConfig.geminiApiKey) {
      issues.push("缺少 Gemini API Key");
    }
    if (runtimeConfig.chatProvider === "gemini" && !runtimeConfig.geminiApiKey) {
      issues.push("缺少 Gemini Chat API Key");
    }
    if (runtimeConfig.chatProvider === "deepseek" && !runtimeConfig.deepseekApiKey) {
      issues.push("缺少 DeepSeek API Key");
    }
    if (runtimeConfig.imageProvider === "novelai" && !runtimeConfig.novelAiApiKey) {
      issues.push("缺少 NovelAI API Key");
    }
  }

  return Response.json({
    ok: issues.length === 0,
    mode: runtimeConfig.mode,
    providers: {
      vision: runtimeConfig.visionProvider,
      image: runtimeConfig.imageProvider,
      chat: runtimeConfig.chatProvider
    },
    issues,
    checkedAt: new Date().toISOString()
  });
}
