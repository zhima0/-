export type ChatRole = "system" | "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ChatStreamInput = {
  messages: ChatMessage[];
  model?: string;
  temperature?: number;
  topP?: number;
};

export interface ChatProvider {
  readonly name: string;
  stream(input: ChatStreamInput): AsyncGenerator<string>;
}
