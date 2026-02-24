"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { ApiField } from "../../components/settings/api-fields.tsx";
import { ProviderSelect } from "../../components/settings/provider-select.tsx";
import {
  loadRuntimeConfigFromStorage,
  loadRuntimePresetsFromStorage,
  saveRuntimePresetsToStorage,
  type RuntimePreset,
  saveRuntimeConfigToStorage
} from "../../lib/config/storage.ts";

type SettingsForm = {
  mode: "demo" | "online";
  visionProvider: "mock" | "gemini";
  imageProvider: "mock" | "novelai";
  chatProvider: "mock" | "gemini" | "deepseek";
  geminiApiKey: string;
  deepseekApiKey: string;
  novelAiApiKey: string;
  novelAiImageEndpoint: string;
};

const defaultForm: SettingsForm = {
  mode: "demo",
  visionProvider: "mock",
  imageProvider: "mock",
  chatProvider: "mock",
  geminiApiKey: "",
  deepseekApiKey: "",
  novelAiApiKey: "",
  novelAiImageEndpoint: "https://api.novelai.net/ai/generate-image"
};

const modeOptions = [
  { value: "demo", label: "Demo（离线演示）" },
  { value: "online", label: "Online（调用真实 API）" }
] as const;

const visionOptions = [
  { value: "mock", label: "Mock" },
  { value: "gemini", label: "Gemini" }
] as const;

const imageOptions = [
  { value: "mock", label: "Mock" },
  { value: "novelai", label: "NovelAI" }
] as const;

const chatOptions = [
  { value: "mock", label: "Mock" },
  { value: "gemini", label: "Gemini" },
  { value: "deepseek", label: "DeepSeek" }
] as const;

function readOneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  if (typeof value !== "string") return fallback;
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

function sanitizeImportedConfig(raw: unknown): SettingsForm {
  if (!raw || typeof raw !== "object") return defaultForm;

  const src = raw as Partial<SettingsForm>;

  return {
    mode: readOneOf(src.mode, ["demo", "online"], defaultForm.mode),
    visionProvider: readOneOf(src.visionProvider, ["mock", "gemini"], defaultForm.visionProvider),
    imageProvider: readOneOf(src.imageProvider, ["mock", "novelai"], defaultForm.imageProvider),
    chatProvider: readOneOf(src.chatProvider, ["mock", "gemini", "deepseek"], defaultForm.chatProvider),
    geminiApiKey: typeof src.geminiApiKey === "string" ? src.geminiApiKey : defaultForm.geminiApiKey,
    deepseekApiKey:
      typeof src.deepseekApiKey === "string" ? src.deepseekApiKey : defaultForm.deepseekApiKey,
    novelAiApiKey: typeof src.novelAiApiKey === "string" ? src.novelAiApiKey : defaultForm.novelAiApiKey,
    novelAiImageEndpoint:
      typeof src.novelAiImageEndpoint === "string" && src.novelAiImageEndpoint.trim()
        ? src.novelAiImageEndpoint
        : defaultForm.novelAiImageEndpoint
  };
}

export default function SettingsPage() {
  const [form, setForm] = useState<SettingsForm>(defaultForm);
  const [status, setStatus] = useState("");
  const [testing, setTesting] = useState(false);
  const [presets, setPresets] = useState<RuntimePreset[]>([]);
  const [presetName, setPresetName] = useState("");
  const [selectedPreset, setSelectedPreset] = useState("");
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const saved = loadRuntimeConfigFromStorage();
    const savedPresets = loadRuntimePresetsFromStorage();
    setForm((prev) => ({ ...prev, ...saved }));
    setPresets(savedPresets);
    setSelectedPreset(savedPresets[0]?.name ?? "");
  }, []);

  function updateField<Key extends keyof SettingsForm>(key: Key, value: SettingsForm[Key]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSave() {
    saveRuntimeConfigToStorage(form);
    setStatus("设置已保存到浏览器本地存储。");
  }

  function handleReset() {
    saveRuntimeConfigToStorage(defaultForm);
    setForm(defaultForm);
    setStatus("已恢复默认设置。");
  }

  function handleExportConfig() {
    const blob = new Blob([JSON.stringify(form, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "insect-anthro-settings.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus("配置已导出。请妥善保管密钥。");
  }

  function handleImportButtonClick() {
    importInputRef.current?.click();
  }

  function handleSavePreset() {
    const name = presetName.trim();
    if (!name) {
      setStatus("请先输入预设名称。");
      return;
    }

    const nextPreset: RuntimePreset = {
      name,
      config: form,
      updatedAt: new Date().toISOString()
    };
    const nextPresets = [nextPreset, ...presets.filter((item) => item.name !== name)];
    setPresets(nextPresets);
    setSelectedPreset(name);
    setPresetName("");
    saveRuntimePresetsToStorage(nextPresets);
    setStatus(`预设「${name}」已保存。`);
  }

  function handleLoadPreset() {
    if (!selectedPreset) {
      setStatus("请先选择预设。");
      return;
    }

    const target = presets.find((item) => item.name === selectedPreset);
    if (!target) {
      setStatus("未找到该预设。");
      return;
    }

    setForm((prev) => ({ ...prev, ...target.config }));
    setStatus(`已加载预设「${target.name}」。`);
  }

  function handleDeletePreset() {
    if (!selectedPreset) {
      setStatus("请先选择要删除的预设。");
      return;
    }

    const nextPresets = presets.filter((item) => item.name !== selectedPreset);
    if (nextPresets.length === presets.length) {
      setStatus("未找到要删除的预设。");
      return;
    }

    setPresets(nextPresets);
    saveRuntimePresetsToStorage(nextPresets);
    setSelectedPreset(nextPresets[0]?.name ?? "");
    setStatus(`预设「${selectedPreset}」已删除。`);
  }

  async function handleImportConfig(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const next = sanitizeImportedConfig(parsed);
      setForm(next);
      saveRuntimeConfigToStorage(next);
      setStatus("配置已导入并保存。");
    } catch {
      setStatus("导入失败：文件不是有效的 JSON 配置。");
    }
  }

  async function handleTestApiConnection() {
    setTesting(true);
    setStatus("正在测试 API 连接...");

    try {
      const response = await fetch("/api/health", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ runtimeConfig: form })
      });

      const data = (await response.json()) as {
        ok?: boolean;
        mode?: string;
        providers?: Record<string, string>;
        issues?: string[];
      };

      if (!response.ok) {
        throw new Error("连接测试失败，请稍后重试。");
      }

      if (data.ok) {
        setStatus(
          `连接测试通过（${data.mode ?? "unknown"} / chat:${data.providers?.chat ?? "unknown"}）`
        );
      } else {
        setStatus(`连接测试未通过：${(data.issues ?? []).join("；") || "请检查配置。"}`);
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "连接测试失败。");
    } finally {
      setTesting(false);
    }
  }

  return (
    <main style={{ maxWidth: "880px", margin: "0 auto", padding: "24px 16px" }}>
      <header style={{ marginBottom: "16px" }}>
        <h1 style={{ margin: 0 }}>API 与模型设置</h1>
        <p style={{ marginTop: "8px" }}>
          可输入运行时配置。未输入时，将自动回退到服务器 .env 配置。
        </p>
      </header>

      <section
        style={{
          display: "grid",
          gap: "14px",
          padding: "16px",
          border: "2px solid #d6dbff",
          borderRadius: "16px",
          background: "#f9faff"
        }}
      >
        <ProviderSelect
          label="运行模式"
          name="mode"
          value={form.mode}
          options={modeOptions as unknown as { value: string; label: string }[]}
          onChange={(value) => updateField("mode", value as SettingsForm["mode"])}
        />

        <ProviderSelect
          label="视觉识别 Provider"
          name="visionProvider"
          value={form.visionProvider}
          options={visionOptions as unknown as { value: string; label: string }[]}
          onChange={(value) => updateField("visionProvider", value as SettingsForm["visionProvider"])}
        />

        <ProviderSelect
          label="生图 Provider"
          name="imageProvider"
          value={form.imageProvider}
          options={imageOptions as unknown as { value: string; label: string }[]}
          onChange={(value) => updateField("imageProvider", value as SettingsForm["imageProvider"])}
        />

        <ProviderSelect
          label="对话 Provider"
          name="chatProvider"
          value={form.chatProvider}
          options={chatOptions as unknown as { value: string; label: string }[]}
          onChange={(value) => updateField("chatProvider", value as SettingsForm["chatProvider"])}
        />

        <ApiField
          label="Gemini API Key"
          name="geminiApiKey"
          value={form.geminiApiKey}
          onChange={(value) => updateField("geminiApiKey", value)}
        />
        <ApiField
          label="DeepSeek API Key"
          name="deepseekApiKey"
          value={form.deepseekApiKey}
          onChange={(value) => updateField("deepseekApiKey", value)}
        />
        <ApiField
          label="NovelAI API Key"
          name="novelAiApiKey"
          value={form.novelAiApiKey}
          onChange={(value) => updateField("novelAiApiKey", value)}
        />
        <ApiField
          label="NovelAI Endpoint"
          name="novelAiImageEndpoint"
          value={form.novelAiImageEndpoint}
          type="text"
          onChange={(value) => updateField("novelAiImageEndpoint", value)}
        />

        <section
          data-presets-manager
          style={{
            border: "1px solid #d7dcff",
            borderRadius: "12px",
            background: "#ffffff",
            padding: "12px",
            display: "grid",
            gap: "10px"
          }}
        >
          <h2 style={{ margin: 0, fontSize: "16px" }}>API 预设</h2>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <input
              name="presetName"
              value={presetName}
              onChange={(event) => setPresetName(event.target.value)}
              placeholder="输入预设名称（例如：比赛现场）"
              style={{
                flex: "1 1 240px",
                border: "1px solid #cfd4ff",
                borderRadius: "8px",
                padding: "8px 10px"
              }}
            />
            <button
              type="button"
              onClick={handleSavePreset}
              style={{
                border: "1px solid #cfd4ff",
                borderRadius: "8px",
                padding: "8px 12px",
                background: "#fff",
                color: "var(--color-text-primary)",
                cursor: "pointer"
              }}
            >
              保存为预设
            </button>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <select
              name="presetSelect"
              value={selectedPreset}
              onChange={(event) => setSelectedPreset(event.target.value)}
              style={{
                flex: "1 1 240px",
                border: "1px solid #cfd4ff",
                borderRadius: "8px",
                padding: "8px 10px",
                background: "#fff"
              }}
            >
              {presets.length === 0 ? <option value="">暂无预设</option> : null}
              {presets.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleLoadPreset}
              style={{
                border: "1px solid #cfd4ff",
                borderRadius: "8px",
                padding: "8px 12px",
                background: "#fff",
                color: "var(--color-text-primary)",
                cursor: "pointer"
              }}
            >
              加载预设
            </button>
            <button
              type="button"
              onClick={handleDeletePreset}
              style={{
                border: "1px solid #cfd4ff",
                borderRadius: "8px",
                padding: "8px 12px",
                background: "#fff",
                color: "var(--color-text-primary)",
                cursor: "pointer"
              }}
            >
              删除预设
            </button>
          </div>
        </section>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={handleSave}
            style={{
              border: "none",
              borderRadius: "10px",
              padding: "9px 14px",
              background: "var(--color-primary)",
              color: "#fff",
              cursor: "pointer"
            }}
          >
            保存设置
          </button>
          <button
            type="button"
            onClick={handleReset}
            style={{
              border: "1px solid #cfd4ff",
              borderRadius: "10px",
              padding: "9px 14px",
              background: "#fff",
              color: "var(--color-text-primary)",
              cursor: "pointer"
            }}
          >
            恢复默认
          </button>
          <button
            type="button"
            onClick={handleExportConfig}
            style={{
              border: "1px solid #cfd4ff",
              borderRadius: "10px",
              padding: "9px 14px",
              background: "#fff",
              color: "var(--color-text-primary)",
              cursor: "pointer"
            }}
          >
            导出配置
          </button>
          <button
            type="button"
            onClick={handleImportButtonClick}
            style={{
              border: "1px solid #cfd4ff",
              borderRadius: "10px",
              padding: "9px 14px",
              background: "#fff",
              color: "var(--color-text-primary)",
              cursor: "pointer"
            }}
          >
            导入配置
          </button>
          <button
            type="button"
            onClick={handleTestApiConnection}
            disabled={testing}
            style={{
              border: "none",
              borderRadius: "10px",
              padding: "9px 14px",
              background: "var(--color-cta)",
              color: "#fff",
              cursor: testing ? "not-allowed" : "pointer"
            }}
          >
            {testing ? "测试中..." : "测试 API 连接"}
          </button>
          <a
            href="/"
            style={{
              alignSelf: "center",
              color: "var(--color-primary)"
            }}
          >
            返回演示主页
          </a>
        </div>

        <input
          ref={importInputRef}
          type="file"
          accept="application/json,.json"
          style={{ display: "none" }}
          onChange={handleImportConfig}
        />

        {status ? <p style={{ margin: 0 }}>{status}</p> : null}
      </section>
    </main>
  );
}
