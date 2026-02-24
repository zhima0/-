import { getImageProvider } from "../../../lib/providers/image/index.ts";

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8"
    }
  });
}

type GenerateImageBody = {
  imagePrompt?: unknown;
  negativePrompt?: unknown;
  runtimeConfig?: unknown;
};

export async function POST(request: Request): Promise<Response> {
  let body: GenerateImageBody = {};

  try {
    body = (await request.json()) as GenerateImageBody;
  } catch {
    return json({ error: "invalid JSON body" }, 400);
  }

  if (typeof body.imagePrompt !== "string" || body.imagePrompt.trim().length === 0) {
    return json({ error: "imagePrompt is required" }, 400);
  }

  const runtimeConfig =
    body.runtimeConfig && typeof body.runtimeConfig === "object"
      ? (body.runtimeConfig as Record<string, unknown>)
      : undefined;

  const provider = getImageProvider(runtimeConfig);
  const startedAt = Date.now();

  try {
    const output = await provider.generate({
      imagePrompt: body.imagePrompt,
      negativePrompt:
        typeof body.negativePrompt === "string" ? body.negativePrompt : undefined
    });

    return json({
      ...output,
      latencyMs: Date.now() - startedAt
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "image generation failed";
    return json({ error: message }, 500);
  }
}
