"use client";

type PersonaCardProps = {
  roleName: string;
  title: string;
  imagePrompt: string;
  imageUrl: string;
  generating: boolean;
  onGenerate: () => void;
};

export function PersonaCard({
  roleName,
  title,
  imagePrompt,
  imageUrl,
  generating,
  onGenerate
}: PersonaCardProps) {
  return (
    <section
      style={{
        border: "1px solid var(--color-accent)",
        borderRadius: "12px",
        padding: "16px",
        background: "rgba(255,255,255,0.72)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>3. 拟人角色</h2>
      <p style={{ marginBottom: "8px" }}>
        角色名：<strong>{roleName}</strong>
      </p>
      <p style={{ marginTop: 0, marginBottom: "8px" }}>{title}</p>
      <p
        style={{
          marginTop: 0,
          padding: "10px",
          borderRadius: "8px",
          background: "rgba(168, 192, 160, 0.15)",
          fontSize: "13px"
        }}
      >
        Prompt: {imagePrompt}
      </p>
      <button
        onClick={onGenerate}
        disabled={generating}
        style={{
          border: "none",
          background: "var(--color-accent)",
          color: "var(--color-text-primary)",
          padding: "8px 14px",
          borderRadius: "8px",
          cursor: generating ? "not-allowed" : "pointer"
        }}
      >
        {generating ? "生成中..." : "生成拟人角色图"}
      </button>
      {imageUrl ? (
        <div style={{ marginTop: "12px" }}>
          <img
            src={imageUrl}
            alt="anthro insect character"
            style={{ width: "100%", borderRadius: "10px", border: "1px solid #d7e3d4" }}
          />
        </div>
      ) : null}
    </section>
  );
}
