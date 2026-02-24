"use client";

type Stage = "upload" | "analysis" | "persona" | "chat";

type DemoControlPanelProps = {
  stage: Stage;
  modeLabel: string;
  busy: boolean;
  demoModeEnabled: boolean;
  onReplay: () => void;
  onAdvance: () => void;
};

const stageScript: Record<Stage, string> = {
  upload: "Step 1: 上传昆虫照片，然后点击识别。",
  analysis: "Step 2: 展示识别到的关键特征和习性。",
  persona: "Step 3: 一键生成拟人形象并展示 Prompt 证据。",
  chat: "Step 4: 进入角色对话并进行科普互动。"
};

export function DemoControlPanel({
  stage,
  modeLabel,
  busy,
  demoModeEnabled,
  onReplay,
  onAdvance
}: DemoControlPanelProps) {
  return (
    <section
      data-demo-control
      style={{
        marginBottom: "14px",
        padding: "12px",
        borderRadius: "14px",
        border: "2px dashed #c8ceff",
        background: "#ffffffcc"
      }}
    >
      <p data-runtime-mode style={{ margin: "0 0 6px", fontSize: "13px" }}>
        运行模式：<strong>{modeLabel}</strong>
      </p>
      <p style={{ margin: "0 0 10px", fontSize: "13px" }}>{stageScript[stage]}</p>
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={onAdvance}
          disabled={busy}
          style={{
            border: "none",
            background: "var(--color-primary)",
            color: "#fff",
            padding: "7px 12px",
            borderRadius: "8px",
            cursor: busy ? "not-allowed" : "pointer"
          }}
        >
          推进到下一步
        </button>
        {demoModeEnabled ? (
          <button
            type="button"
            onClick={onReplay}
            style={{
              border: "none",
              background: "var(--color-cta)",
              color: "#fff",
              padding: "7px 12px",
              borderRadius: "8px",
              cursor: "pointer"
            }}
          >
            一键回放
          </button>
        ) : null}
      </div>
    </section>
  );
}
