import { DeepseekChatProvider } from "./deepseek.provider.ts";
import { GeminiChatProvider } from "./gemini.provider.ts";
import { MockChatProvider } from "./mock-chat.provider.ts";
import type { ChatProvider } from "./types.ts";

type EnvLike = Record<string, string | undefined>;

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function getChatProvider(
  runtimeConfig?: Record<string, unknown>,
  env: EnvLike = process.env
): ChatProvider {
  const provider = String(
    readString(runtimeConfig?.chatProvider) || env.CHAT_PROVIDER || "mock"
  ).toLowerCase();

  if (provider === "gemini") {
    return new GeminiChatProvider({
      apiKey: readString(runtimeConfig?.geminiApiKey) || env.GEMINI_API_KEY
    });
  }
  if (provider === "deepseek") {
    return new DeepseekChatProvider({
      apiKey: readString(runtimeConfig?.deepseekApiKey) || env.DEEPSEEK_API_KEY
    });
  }
  return new MockChatProvider();
}
