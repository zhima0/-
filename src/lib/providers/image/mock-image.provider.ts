import { createHash } from "node:crypto";

import type { GenerateImageInput, GenerateImageOutput, ImageProvider } from "./types.ts";

export class MockImageProvider implements ImageProvider {
  async generate(input: GenerateImageInput): Promise<GenerateImageOutput> {
    const digest = createHash("sha1").update(input.imagePrompt).digest("hex").slice(0, 16);
    return {
      provider: "mock",
      imageUrl: `https://mock.image.local/${digest}.png`
    };
  }
}
