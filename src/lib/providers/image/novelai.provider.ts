import type { GenerateImageInput, GenerateImageOutput, ImageProvider } from "./types.ts";

type NovelAiResponse = {
  image?: unknown;
  url?: unknown;
};

export class NovelAiProvider implements ImageProvider {
  private readonly runtimeApiKey?: string;
  private readonly runtimeEndpoint?: string;

  constructor(runtimeApiKey?: string, runtimeEndpoint?: string) {
    this.runtimeApiKey = runtimeApiKey;
    this.runtimeEndpoint = runtimeEndpoint;
  }

  async generate(input: GenerateImageInput): Promise<GenerateImageOutput> {
    const apiKey = this.runtimeApiKey || process.env.NOVELAI_API_KEY;
    const endpoint =
      this.runtimeEndpoint ||
      process.env.NOVELAI_IMAGE_ENDPOINT ||
      "https://api.novelai.net/ai/generate-image";

    if (!apiKey) {
      throw new Error("NOVELAI_API_KEY is not configured");
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        prompt: input.imagePrompt,
        negative_prompt: input.negativePrompt ?? ""
      })
    });

    if (!response.ok) {
      throw new Error(`NovelAI image request failed: ${response.status}`);
    }

    const data = (await response.json()) as NovelAiResponse;
    const imageBase64 = typeof data.image === "string" ? data.image : undefined;
    const imageUrl = typeof data.url === "string" ? data.url : undefined;

    if (!imageBase64 && !imageUrl) {
      throw new Error("NovelAI response missing image payload");
    }

    return {
      provider: "novelai",
      imageUrl,
      imageBase64
    };
  }
}
