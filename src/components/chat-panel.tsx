"use client";

type UiMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatPanelProps = {
  messages: UiMessage[];
  input: string;
  busy: boolean;
  quickPrompts: string[];
  onInputChange: (next: string) => void;
  onQuickPrompt: (prompt: string) => void;
  onSend: () => void;
};

export function ChatPanel({
  messages,
  input,
  busy,
  quickPrompts,
  onInputChange,
  onQuickPrompt,
  onSend
}: ChatPanelProps) {
  return (
    <section
      style={{
        border: "1px solid var(--color-accent)",
        borderRadius: "12px",
        padding: "16px",
        background: "rgba(255,255,255,0.72)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>4. 角色对话</h2>
      <div
        style={{
          maxHeight: "260px",
          overflowY: "auto",
          marginBottom: "12px",
          paddingRight: "4px"
        }}
      >
        {messages.length === 0 ? (
          <p style={{ marginTop: 0, opacity: 0.72 }}>先发送一句话开始互动。</p>
        ) : (
          messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              style={{
                display: "flex",
                justifyContent: message.role === "user" ? "flex-end" : "flex-start",
                marginBottom: "10px"
              }}
            >
              <div
                style={{
                  maxWidth: "86%",
                  padding: "8px 10px",
                  borderRadius: "10px",
                  background:
                    message.role === "user"
                      ? "rgba(168, 192, 160, 0.35)"
                      : "rgba(245, 250, 246, 1)",
                  border: "1px solid rgba(168, 192, 160, 0.4)"
                }}
              >
                <strong style={{ fontSize: "12px" }}>
                  {message.role === "user" ? "你" : "昆虫娘"}
                </strong>
                <p style={{ margin: "4px 0 0" }}>{message.content || "..."}</p>
              </div>
            </div>
          ))
        )}
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        <div
          data-quick-prompts
          style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}
        >
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onQuickPrompt(prompt)}
              disabled={busy}
              style={{
                border: "1px solid #c2d1cb",
                background: "#fff",
                color: "var(--color-text-primary)",
                padding: "5px 8px",
                borderRadius: "999px",
                fontSize: "12px",
                cursor: busy ? "not-allowed" : "pointer"
              }}
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        <input
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder="输入你想了解的问题"
          style={{
            flex: 1,
            border: "1px solid #c2d1cb",
            borderRadius: "8px",
            padding: "8px 10px"
          }}
        />
        <button
          onClick={onSend}
          disabled={busy}
          style={{
            border: "none",
            background: "var(--color-accent)",
            color: "var(--color-text-primary)",
            padding: "8px 14px",
            borderRadius: "8px",
            cursor: busy ? "not-allowed" : "pointer"
          }}
        >
          {busy ? "发送中..." : "发送"}
        </button>
      </div>
    </section>
  );
}
