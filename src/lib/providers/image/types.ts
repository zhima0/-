export type GenerateImageInput = {
  imagePrompt: string;
  negativePrompt?: string;
};

export type GenerateImageOutput = {
  provider: string;
  imageUrl?: string;
  imageBase64?: string;
};

export interface ImageProvider {
  generate(input: GenerateImageInput): Promise<GenerateImageOutput>;
}
