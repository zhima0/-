export type RuntimeMode = "demo" | "online";
export type VisionProviderName = "mock" | "gemini";
export type ImageProviderName = "mock" | "novelai";
export type ChatProviderName = "mock" | "gemini" | "deepseek";

export type RuntimeConfig = {
  mode: RuntimeMode;
  visionProvider: VisionProviderName;
  imageProvider: ImageProviderName;
  chatProvider: ChatProviderName;
  geminiApiKey: string;
  deepseekApiKey: string;
  novelAiApiKey: string;
  novelAiImageEndpoint: string;
};

type EnvLike = Record<string, string | undefined>;

const DEFAULT_CONFIG: RuntimeConfig = {
  mode: "online",
  visionProvider: "mock",
  imageProvider: "mock",
  chatProvider: "mock",
  geminiApiKey: "",
  deepseekApiKey: "",
  novelAiApiKey: "",
  novelAiImageEndpoint: "https://api.novelai.net/ai/generate-image"
};

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function readBooleanLike(value: unknown): boolean {
  const normalized = readString(value).toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes" || normalized === "on";
}

function pickRuntimeMode(requestMode: unknown, env: EnvLike): RuntimeMode {
  const fromRequest = readString(requestMode).toLowerCase();
  if (fromRequest === "demo") return "demo";
  if (fromRequest === "online") return "online";

  if (readBooleanLike(env.DEMO_MODE) || readBooleanLike(env.NEXT_PUBLIC_DEMO_MODE)) {
    return "demo";
  }
  return DEFAULT_CONFIG.mode;
}

function pickVisionProvider(value: unknown): VisionProviderName {
  const normalized = readString(value).toLowerCase();
  if (normalized === "gemini") return "gemini";
  return DEFAULT_CONFIG.visionProvider;
}

function pickImageProvider(value: unknown, env: EnvLike): ImageProviderName {
  const normalized = readString(value).toLowerCase();
  if (normalized === "novelai") return "novelai";
  if (normalized === "mock") return "mock";
  if (readBooleanLike(env.USE_NOVELAI)) return "novelai";
  return DEFAULT_CONFIG.imageProvider;
}

function pickChatProvider(value: unknown, env: EnvLike): ChatProviderName {
  const normalized = readString(value || env.CHAT_PROVIDER).toLowerCase();
  if (normalized === "gemini") return "gemini";
  if (normalized === "deepseek") return "deepseek";
  return DEFAULT_CONFIG.chatProvider;
}

export function mergeRuntimeConfig(
  requestConfig: Record<string, unknown> = {},
  env: EnvLike = process.env
): RuntimeConfig {
  return {
    mode: pickRuntimeMode(requestConfig.mode, env),
    visionProvider: pickVisionProvider(requestConfig.visionProvider),
    imageProvider: pickImageProvider(requestConfig.imageProvider, env),
    chatProvider: pickChatProvider(requestConfig.chatProvider, env),
    geminiApiKey: readString(requestConfig.geminiApiKey || env.GEMINI_API_KEY),
    deepseekApiKey: readString(requestConfig.deepseekApiKey || env.DEEPSEEK_API_KEY),
    novelAiApiKey: readString(requestConfig.novelAiApiKey || env.NOVELAI_API_KEY),
    novelAiImageEndpoint:
      readString(requestConfig.novelAiImageEndpoint || env.NOVELAI_IMAGE_ENDPOINT) ||
      DEFAULT_CONFIG.novelAiImageEndpoint
  };
}
