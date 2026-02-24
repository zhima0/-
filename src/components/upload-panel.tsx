"use client";

type UploadPanelProps = {
  selectedFileName: string;
  analyzing: boolean;
  onPickFile: (file: File | null) => void;
  onAnalyze: () => void;
};

export function UploadPanel({
  selectedFileName,
  analyzing,
  onPickFile,
  onAnalyze
}: UploadPanelProps) {
  return (
    <section
      style={{
        border: "1px solid var(--color-accent)",
        borderRadius: "12px",
        padding: "16px",
        background: "rgba(255,255,255,0.72)"
      }}
    >
      <h2 style={{ marginTop: 0, marginBottom: "10px" }}>1. 上传昆虫照片</h2>
      <input
        type="file"
        accept="image/*"
        onChange={(event) => onPickFile(event.target.files?.[0] ?? null)}
      />
      <p style={{ margin: "8px 0 12px" }}>
        {selectedFileName ? `已选择：${selectedFileName}` : "请先选择一张昆虫照片"}
      </p>
      <button
        onClick={onAnalyze}
        disabled={analyzing}
        style={{
          border: "none",
          background: "var(--color-accent)",
          color: "var(--color-text-primary)",
          padding: "8px 14px",
          borderRadius: "8px",
          cursor: analyzing ? "not-allowed" : "pointer"
        }}
      >
        {analyzing ? "识别中..." : "开始识别"}
      </button>
    </section>
  );
}
