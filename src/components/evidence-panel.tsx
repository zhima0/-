"use client";

import type { InsectAnalysis } from "../lib/types/insect.ts";

type EvidencePanelProps = {
  stage: "upload" | "analysis" | "persona" | "chat";
  analysis: InsectAnalysis | null;
  imagePrompt: string;
  systemPrompt: string;
  imageProvider: string;
  latencyMs: number | null;
  lastError: string;
};

export function EvidencePanel({
  stage,
  analysis,
  imagePrompt,
  systemPrompt,
  imageProvider,
  latencyMs,
  lastError
}: EvidencePanelProps) {
  return (
    <aside
      style={{
        border: "1px solid var(--color-accent)",
        borderRadius: "12px",
        padding: "16px",
        background: "rgba(255,255,255,0.8)",
        position: "sticky",
        top: "16px"
      }}
    >
      <h3 style={{ marginTop: 0 }}>证据面板</h3>
      <p style={{ marginTop: 0 }}>
        当前阶段：<strong>{stage}</strong>
      </p>
      {analysis ? (
        <div>
          <p style={{ marginBottom: "6px" }}>识别关键词</p>
          <p style={{ marginTop: 0, fontSize: "13px", lineHeight: 1.5 }}>
            {analysis.traits.join(" / ")}
          </p>
        </div>
      ) : null}
      {imagePrompt ? (
        <div>
          <p style={{ marginBottom: "6px" }}>生图 Prompt</p>
          <p style={{ marginTop: 0, fontSize: "12px", lineHeight: 1.5 }}>{imagePrompt}</p>
        </div>
      ) : null}
      {systemPrompt ? (
        <div>
          <p style={{ marginBottom: "6px" }}>System Prompt</p>
          <p style={{ marginTop: 0, fontSize: "12px", lineHeight: 1.5 }}>{systemPrompt}</p>
        </div>
      ) : null}
      {imageProvider ? (
        <p style={{ marginBottom: "4px" }}>生图 Provider：{imageProvider}</p>
      ) : null}
      {latencyMs !== null ? <p style={{ marginTop: 0 }}>生图耗时：{latencyMs}ms</p> : null}
      {lastError ? (
        <p style={{ color: "#a33636", marginBottom: 0 }}>错误：{lastError}</p>
      ) : null}
    </aside>
  );
}
