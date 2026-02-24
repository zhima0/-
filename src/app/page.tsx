"use client";

import { useEffect, useMemo, useState } from "react";

import { AnalysisCard } from "../components/analysis-card.tsx";
import { ChatPanel } from "../components/chat-panel.tsx";
import { DemoControlPanel } from "../components/demo-control-panel.tsx";
import { EvidencePanel } from "../components/evidence-panel.tsx";
import { PersonaCard } from "../components/persona-card.tsx";
import { UploadPanel } from "../components/upload-panel.tsx";
import {
  createDemoAssistantReply,
  createDemoPlaybackResult,
  inferFixtureIdFromFileName,
  isDemoModeEnabled,
  type DemoPlaybackResult
} from "../lib/demo/mode.ts";
import { loadRuntimeConfigFromStorage } from "../lib/config/storage.ts";
import type { RuntimeConfig } from "../lib/config/runtime.ts";
import type { InsectAnalysis } from "../lib/types/insect.ts";

type Stage = "upload" | "analysis" | "persona" | "chat";

type UiMessage = {
  role: "user" | "assistant";
  content: string;
};

const stageOrder: Stage[] = ["upload", "analysis", "persona", "chat"];
const stageLabel: Record<Stage, string> = {
  upload: "上传昆虫图",
  analysis: "识别特征",
  persona: "生成娘化形象",
  chat: "角色科普对话"
};
const judgeQuickPrompts = [
  "请用三句话介绍你的生态作用。",
  "你最明显的外形特征是什么？",
  "如果在校园里遇到你，我该如何观察与保护你？"
];

function isInsectAnalysis(value: unknown): value is InsectAnalysis {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<InsectAnalysis>;
  return (
    typeof candidate.speciesCn === "string" &&
    typeof candidate.confidence === "number" &&
    Array.isArray(candidate.traits) &&
    Array.isArray(candidate.morphology) &&
    Array.isArray(candidate.habits)
  );
}

function buildPrompts(analysis: InsectAnalysis) {
  const roleName = `${analysis.speciesCn} Guide Spirit`;
  const title = `${analysis.speciesCn} Companion`;
  const imagePrompt = `anime anthropomorphic character, inspired by ${analysis.speciesCn}, traits: ${analysis.traits.join(
    ", "
  )}, morphology: ${analysis.morphology.join(", ")}, habits: ${analysis.habits.join(", ")}`;
  const systemPrompt = `You are ${roleName}. Stay in character as a friendly science guide based on ${analysis.speciesCn}. Explain habits naturally: ${analysis.habits.join(
    ", "
  )}.`;

  return { roleName, title, imagePrompt, systemPrompt };
}

function parseEventBlock(block: string): { event: string; payload: Record<string, unknown> } {
  const lines = block.split("\n");
  const event = lines.find((line) => line.startsWith("event: "))?.slice(7) ?? "";
  const dataRaw = lines.find((line) => line.startsWith("data: "))?.slice(6) ?? "{}";

  try {
    return { event, payload: JSON.parse(dataRaw) as Record<string, unknown> };
  } catch {
    return { event, payload: {} };
  }
}

export default function HomePage() {
  const [runtimeConfig, setRuntimeConfig] = useState<Partial<RuntimeConfig>>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [demoSnapshot, setDemoSnapshot] = useState<DemoPlaybackResult | null>(null);
  const [analysis, setAnalysis] = useState<InsectAnalysis | null>(null);
  const [roleName, setRoleName] = useState("");
  const [title, setTitle] = useState("");
  const [imagePrompt, setImagePrompt] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageProvider, setImageProvider] = useState("");
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [chatBusy, setChatBusy] = useState(false);
  const [lastError, setLastError] = useState("");
  const demoModeEnabled = useMemo(() => {
    if (runtimeConfig.mode === "demo") return true;
    if (runtimeConfig.mode === "online") return false;
    return isDemoModeEnabled();
  }, [runtimeConfig.mode]);

  useEffect(() => {
    setRuntimeConfig(loadRuntimeConfigFromStorage());
  }, []);

  const stage = useMemo<Stage>(() => {
    if (messages.length > 0) return "chat";
    if (imageUrl) return "chat";
    if (analysis) return "persona";
    return "upload";
  }, [analysis, imageUrl, messages.length]);
  const activeStageIndex = stageOrder.indexOf(stage);

  function applyDemoSnapshot(
    snapshot: DemoPlaybackResult,
    options: { includeImage: boolean; includeIntro: boolean }
  ) {
    setDemoSnapshot(snapshot);
    setAnalysis(snapshot.analysis);
    setRoleName(snapshot.roleName);
    setTitle(snapshot.title);
    setImagePrompt(snapshot.imagePrompt);
    setSystemPrompt(snapshot.systemPrompt);

    if (options.includeImage) {
      setImageUrl(snapshot.imageUrl);
      setImageProvider("offline-demo");
      setLatencyMs(0);
    } else {
      setImageUrl("");
      setImageProvider("");
      setLatencyMs(null);
    }

    if (options.includeIntro) {
      setMessages([{ role: "assistant", content: snapshot.introMessage }]);
    } else {
      setMessages([]);
    }
  }

  async function handleAnalyze() {
    if (!selectedFile && !demoModeEnabled) {
      setLastError("请先上传图片。");
      return;
    }

    setAnalyzing(true);
    setLastError("");

    try {
      if (demoModeEnabled) {
        const fixtureId = inferFixtureIdFromFileName(selectedFile?.name ?? "");
        const snapshot = createDemoPlaybackResult(fixtureId);
        applyDemoSnapshot(snapshot, { includeImage: false, includeIntro: false });
        return;
      }

      if (!selectedFile) {
        throw new Error("请先上传图片。");
      }

      const formData = new FormData();
      formData.set("image", selectedFile);
      formData.set("runtimeConfig", JSON.stringify(runtimeConfig));
      const response = await fetch("/api/analyze", { method: "POST", body: formData });
      const data = (await response.json()) as unknown;

      if (
        !response.ok ||
        (data &&
          typeof data === "object" &&
          "error" in data &&
          typeof (data as { error?: unknown }).error === "string")
      ) {
        throw new Error(
          data &&
            typeof data === "object" &&
            "error" in data &&
            typeof (data as { error?: unknown }).error === "string"
            ? ((data as { error: string }).error)
            : "识别失败"
        );
      }

      if (!isInsectAnalysis(data)) {
        throw new Error("识别结果格式错误");
      }

      setAnalysis(data);
      const prompts = buildPrompts(data);
      setRoleName(prompts.roleName);
      setTitle(prompts.title);
      setImagePrompt(prompts.imagePrompt);
      setSystemPrompt(prompts.systemPrompt);
      setImageUrl("");
      setMessages([]);
      setLatencyMs(null);
      setImageProvider("");
      setDemoSnapshot(null);
    } catch (error) {
      setLastError(error instanceof Error ? error.message : "识别失败");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleGenerateImage() {
    if (!analysis || !imagePrompt) return;

    setGenerating(true);
    setLastError("");

    try {
      if (demoModeEnabled) {
        const snapshot =
          demoSnapshot ??
          createDemoPlaybackResult(inferFixtureIdFromFileName(selectedFile?.name ?? ""));
        applyDemoSnapshot(snapshot, { includeImage: true, includeIntro: true });
        return;
      }

      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ imagePrompt, runtimeConfig })
      });
      const data = (await response.json()) as {
        provider?: string;
        imageUrl?: string;
        imageBase64?: string;
        latencyMs?: number;
        error?: string;
      };

      if (!response.ok || data.error) {
        throw new Error(data.error ?? "生图失败");
      }

      const resolvedImageUrl =
        typeof data.imageUrl === "string" && data.imageUrl.length > 0
          ? data.imageUrl
          : typeof data.imageBase64 === "string" && data.imageBase64.length > 0
          ? `data:image/png;base64,${data.imageBase64}`
          : "";

      if (!resolvedImageUrl) {
        throw new Error("生图结果为空");
      }

      setImageUrl(resolvedImageUrl);
      setImageProvider(data.provider ?? "unknown");
      setLatencyMs(typeof data.latencyMs === "number" ? data.latencyMs : null);
    } catch (error) {
      setLastError(error instanceof Error ? error.message : "生图失败");
    } finally {
      setGenerating(false);
    }
  }

  async function sendChatContent(rawContent: string) {
    const content = rawContent.trim();
    if (!content || !systemPrompt || chatBusy) return;

    const historySnapshot = messages.map((message) => ({ ...message }));
    setChatInput("");
    setChatBusy(true);
    setLastError("");
    setMessages((prev) => [...prev, { role: "user", content }, { role: "assistant", content: "" }]);

    const setAssistantContent = (nextContent: string) => {
      setMessages((prev) => {
        const copied = [...prev];
        for (let index = copied.length - 1; index >= 0; index -= 1) {
          if (copied[index].role === "assistant") {
            copied[index] = { role: "assistant", content: nextContent };
            break;
          }
        }
        return copied;
      });
    };

    try {
      if (demoModeEnabled) {
        const snapshot =
          demoSnapshot ??
          createDemoPlaybackResult(inferFixtureIdFromFileName(selectedFile?.name ?? ""));
        const reply = createDemoAssistantReply(snapshot, content);
        setAssistantContent(reply);
        return;
      }

      const streamMessages = [
        { role: "system", content: systemPrompt },
        ...historySnapshot.map((message) => ({
          role: message.role,
          content: message.content
        })),
        { role: "user", content }
      ];

      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: streamMessages, runtimeConfig })
      });

      if (!response.ok || !response.body) {
        throw new Error("对话接口不可用");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        while (true) {
          const splitIndex = buffer.indexOf("\n\n");
          if (splitIndex === -1) break;

          const block = buffer.slice(0, splitIndex);
          buffer = buffer.slice(splitIndex + 2);

          const { event, payload } = parseEventBlock(block);
          if (event === "chunk" && typeof payload.accumulated === "string") {
            setAssistantContent(payload.accumulated);
          }
          if (event === "done" && typeof payload.result === "string") {
            setAssistantContent(payload.result);
          }
          if (event === "error") {
            throw new Error(
              typeof payload.message === "string" ? payload.message : "流式对话失败"
            );
          }
        }
      }
    } catch (error) {
      setLastError(error instanceof Error ? error.message : "对话失败");
    } finally {
      setChatBusy(false);
    }
  }

  async function handleSendChat() {
    await sendChatContent(chatInput);
  }

  async function handleQuickPrompt(prompt: string) {
    await sendChatContent(prompt);
  }

  async function handleAdvanceStage() {
    if (analyzing || generating || chatBusy) return;

    if (stage === "upload") {
      await handleAnalyze();
      return;
    }

    if (stage === "analysis" || stage === "persona") {
      await handleGenerateImage();
      return;
    }

    if (stage === "chat") {
      await handleQuickPrompt(judgeQuickPrompts[0] ?? "请介绍一下你在生态中的作用。");
    }
  }

  function handleDemoReplay() {
    const snapshot = createDemoPlaybackResult();
    setSelectedFile(null);
    setChatInput("");
    setLastError("");
    setAnalyzing(false);
    setGenerating(false);
    setChatBusy(false);
    applyDemoSnapshot(snapshot, { includeImage: true, includeIntro: true });
  }

  return (
    <main style={{ padding: "16px", maxWidth: "1200px", margin: "0 auto" }}>
      <header
        style={{
          marginBottom: "14px",
          padding: "16px",
          borderRadius: "18px",
          border: "2px solid #d6dbff",
          background: "#ffffffcc",
          boxShadow: "0 8px 20px rgba(79, 70, 229, 0.08)"
        }}
      >
        <h1 style={{ margin: 0, fontFamily: "\"Baloo 2\", \"Noto Sans SC\", sans-serif" }}>
          昆虫拟人科普小程序
        </h1>
        <p style={{ marginTop: "8px" }}>上传昆虫图片，生成拟人角色，并与其进行科普互动。</p>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          <a
            href="/settings"
            style={{
              display: "inline-block",
              color: "#ffffff",
              textDecoration: "none",
              background: "var(--color-primary)",
              borderRadius: "10px",
              padding: "8px 14px"
            }}
          >
            前往 API 设置
          </a>
        </div>
      </header>
      <DemoControlPanel
        stage={stage}
        modeLabel={demoModeEnabled ? "Demo (Offline)" : "Online API"}
        busy={analyzing || generating || chatBusy}
        demoModeEnabled={demoModeEnabled}
        onReplay={handleDemoReplay}
        onAdvance={handleAdvanceStage}
      />
      <section
        data-stage-tracker
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "8px",
          marginBottom: "14px"
        }}
      >
        {stageOrder.map((item, index) => {
          const active = index <= activeStageIndex;
          return (
            <div
              key={item}
              style={{
                padding: "10px 8px",
                borderRadius: "12px",
                border: "2px solid #d6dbff",
                textAlign: "center",
                fontSize: "13px",
                background: active ? "var(--color-secondary)" : "#ffffffb0",
                color: active ? "#fff" : "var(--color-text-primary)",
                boxShadow: active ? "0 6px 14px rgba(79, 70, 229, 0.25)" : "none"
              }}
            >
              {index + 1}. {stageLabel[item]}
            </div>
          );
        })}
      </section>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 2fr) minmax(280px, 1fr)",
          gap: "16px",
          alignItems: "start"
        }}
      >
        <div style={{ display: "grid", gap: "12px" }}>
          <div data-stage="upload">
            <UploadPanel
              selectedFileName={selectedFile?.name ?? ""}
              analyzing={analyzing}
              onPickFile={setSelectedFile}
              onAnalyze={handleAnalyze}
            />
          </div>

          {analysis ? (
            <div data-stage="analysis">
              <AnalysisCard analysis={analysis} />
            </div>
          ) : null}

          {analysis ? (
            <div data-stage="persona">
              <PersonaCard
                roleName={roleName}
                title={title}
                imagePrompt={imagePrompt}
                imageUrl={imageUrl}
                generating={generating}
                onGenerate={handleGenerateImage}
              />
            </div>
          ) : null}

          {imageUrl ? (
            <div data-stage="chat">
              <ChatPanel
                messages={messages}
                input={chatInput}
                busy={chatBusy}
                quickPrompts={judgeQuickPrompts}
                onInputChange={setChatInput}
                onQuickPrompt={handleQuickPrompt}
                onSend={handleSendChat}
              />
            </div>
          ) : null}
        </div>

        <EvidencePanel
          stage={stage}
          analysis={analysis}
          imagePrompt={imagePrompt}
          systemPrompt={systemPrompt}
          imageProvider={imageProvider}
          latencyMs={latencyMs}
          lastError={lastError}
        />
      </div>
    </main>
  );
}
