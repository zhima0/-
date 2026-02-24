import { getChatProvider } from "../../../../lib/providers/chat/index.ts";
import type { ChatMessage } from "../../../../lib/providers/chat/types.ts";

type PostBody = {
  messages?: unknown;
  model?: unknown;
  temperature?: unknown;
  topP?: unknown;
  runtimeConfig?: unknown;
};

function sseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function toChatMessages(input: unknown): ChatMessage[] | null {
  if (!Array.isArray(input)) return null;

  const messages: ChatMessage[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") return null;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if (
      (role !== "system" && role !== "user" && role !== "assistant") ||
      typeof content !== "string"
    ) {
      return null;
    }
    messages.push({ role, content });
  }
  return messages;
}

export async function POST(request: Request): Promise<Response> {
  let body: PostBody;

  try {
    body = (await request.json()) as PostBody;
  } catch {
    return new Response(JSON.stringify({ error: "invalid JSON body" }), {
      status: 400,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  }

  const messages = toChatMessages(body.messages);
  if (!messages || messages.length === 0) {
    return new Response(JSON.stringify({ error: "messages are required" }), {
      status: 400,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  }

  const runtimeConfig =
    body.runtimeConfig && typeof body.runtimeConfig === "object"
      ? (body.runtimeConfig as Record<string, unknown>)
      : undefined;

  const provider = getChatProvider(runtimeConfig);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        controller.enqueue(encoder.encode(sseEvent("meta", { provider: provider.name })));

        let accumulated = "";
        let index = 0;

        for await (const chunk of provider.stream({
          messages,
          model: typeof body.model === "string" ? body.model : undefined,
          temperature: typeof body.temperature === "number" ? body.temperature : undefined,
          topP: typeof body.topP === "number" ? body.topP : undefined
        })) {
          accumulated += chunk;
          controller.enqueue(
            encoder.encode(sseEvent("chunk", { index, chunk, accumulated }))
          );
          index += 1;
        }

        controller.enqueue(encoder.encode(sseEvent("done", { result: accumulated })));
      } catch (error) {
        const message = error instanceof Error ? error.message : "stream failed";
        controller.enqueue(encoder.encode(sseEvent("error", { message })));
      } finally {
        controller.close();
      }
    }
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive"
    }
  });
}
