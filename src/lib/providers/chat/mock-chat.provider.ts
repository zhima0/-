import type { ChatProvider, ChatStreamInput } from "./types.ts";

function getLastUserInput(input: ChatStreamInput): string {
  const fromLast = [...input.messages].reverse().find((item) => item.role === "user");
  return fromLast?.content ?? "";
}

export class MockChatProvider implements ChatProvider {
  readonly name = "mock";

  async *stream(input: ChatStreamInput): AsyncGenerator<string> {
    const lastUserInput = getLastUserInput(input);
    const response = `你好，我是昆虫科普助手。关于“${lastUserInput}”，它通常与昼夜活动节律、觅食方式和栖息环境有关。`;
    const chunks = [response.slice(0, 18), response.slice(18)];

    for (const chunk of chunks) {
      yield chunk;
    }
  }
}
