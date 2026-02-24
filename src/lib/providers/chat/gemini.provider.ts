import type { ChatProvider, ChatStreamInput } from "./types.ts";

type GeminiChatProviderOptions = {
  apiKey?: string;
};

export class GeminiChatProvider implements ChatProvider {
  readonly name = "gemini";
  private readonly options: GeminiChatProviderOptions;

  constructor(options: GeminiChatProviderOptions = {}) {
    this.options = options;
  }

  async *stream(input: ChatStreamInput): AsyncGenerator<string> {
    const apiKey = this.options.apiKey || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    const model = input.model ?? "gemini-1.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        contents: input.messages.map((message) => ({
          role: message.role === "assistant" ? "model" : "user",
          parts: [{ text: message.content }]
        })),
        generationConfig: {
          temperature: typeof input.temperature === "number" ? input.temperature : 0.7,
          topP: typeof input.topP === "number" ? input.topP : 1
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini request failed: ${response.status}`);
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: unknown }> };
      }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== "string" || text.trim() === "") {
      throw new Error("Gemini response missing assistant content");
    }

    yield text;
  }
}
