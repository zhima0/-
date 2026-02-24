import type { ChatProvider, ChatStreamInput } from "./types.ts";

type DeepseekChatProviderOptions = {
  apiKey?: string;
  baseUrl?: string;
};

export class DeepseekChatProvider implements ChatProvider {
  readonly name = "deepseek";
  private readonly options: DeepseekChatProviderOptions;

  constructor(options: DeepseekChatProviderOptions = {}) {
    this.options = options;
  }

  async *stream(input: ChatStreamInput): AsyncGenerator<string> {
    const apiKey = this.options.apiKey || process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      throw new Error("DEEPSEEK_API_KEY is not configured");
    }

    const baseUrl = this.options.baseUrl || process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        model: input.model ?? "deepseek-chat",
        messages: input.messages,
        temperature: typeof input.temperature === "number" ? input.temperature : 0.7,
        top_p: typeof input.topP === "number" ? input.topP : 1,
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`DeepSeek request failed: ${response.status}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const content = data.choices?.[0]?.message?.content;

    if (typeof content !== "string" || content.trim() === "") {
      throw new Error("DeepSeek response missing assistant content");
    }

    yield content;
  }
}
