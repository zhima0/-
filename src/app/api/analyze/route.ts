import { getVisionProvider } from "../../../lib/providers/vision/index.ts";

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8"
    }
  });
}

function parseRuntimeConfig(raw: FormDataEntryValue | null): Record<string, unknown> | undefined {
  if (typeof raw !== "string" || raw.trim() === "") return undefined;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
}

export async function POST(request: Request): Promise<Response> {
  const formData = await request.formData();
  const image = formData.get("image");
  const runtimeConfig = parseRuntimeConfig(formData.get("runtimeConfig"));

  if (!(image instanceof File)) {
    return json({ error: "missing image file" }, 400);
  }

  const provider = getVisionProvider(runtimeConfig);
  const result = await provider.analyze({ file: image });
  return json(result);
}
