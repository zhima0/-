import { MockImageProvider } from "./mock-image.provider.ts";
import { NovelAiProvider } from "./novelai.provider.ts";
import type { ImageProvider } from "./types.ts";

type EnvLike = Record<string, string | undefined>;

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function getImageProvider(
  runtimeConfig?: Record<string, unknown>,
  env: EnvLike = process.env
): ImageProvider {
  const requested = readString(runtimeConfig?.imageProvider).toLowerCase();
  const useNovelAi =
    requested === "novelai" ||
    (requested === "" && String(env.USE_NOVELAI ?? "").toLowerCase() === "true");

  if (!useNovelAi) {
    return new MockImageProvider();
  }

  return new NovelAiProvider(
    readString(runtimeConfig?.novelAiApiKey) || env.NOVELAI_API_KEY,
    readString(runtimeConfig?.novelAiImageEndpoint) || env.NOVELAI_IMAGE_ENDPOINT
  );
}
