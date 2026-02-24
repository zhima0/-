"use client";

import type { InsectAnalysis } from "../lib/types/insect.ts";

type AnalysisCardProps = {
  analysis: InsectAnalysis;
};

function renderTagList(values: string[]) {
  return values.map((value) => (
    <span
      key={value}
      style={{
        display: "inline-block",
        padding: "4px 8px",
        borderRadius: "999px",
        background: "rgba(168, 192, 160, 0.25)",
        marginRight: "8px",
        marginBottom: "8px",
        fontSize: "13px"
      }}
    >
      {value}
    </span>
  ));
}

export function AnalysisCard({ analysis }: AnalysisCardProps) {
  return (
    <section
      style={{
        border: "1px solid var(--color-accent)",
        borderRadius: "12px",
        padding: "16px",
        background: "rgba(255,255,255,0.72)"
      }}
    >
      <h2 style={{ marginTop: 0 }}>2. 识别结果</h2>
      <p style={{ marginTop: 0 }}>
        种类：<strong>{analysis.speciesCn}</strong>（置信度 {(analysis.confidence * 100).toFixed(0)}%）
      </p>
      <div>
        <p style={{ marginBottom: "6px" }}>特征关键词</p>
        {renderTagList(analysis.traits)}
      </div>
      <div>
        <p style={{ marginBottom: "6px" }}>形态学特征</p>
        {renderTagList(analysis.morphology)}
      </div>
      <div>
        <p style={{ marginBottom: "6px" }}>习性特征</p>
        {renderTagList(analysis.habits)}
      </div>
    </section>
  );
}
