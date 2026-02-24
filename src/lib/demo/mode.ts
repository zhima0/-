import {
  getOfflineFixtureById,
  type OfflineDemoFixture
} from "./offline-fixtures.ts";

type EnvLike = Record<string, string | undefined>;

function parseBooleanLike(value: string | undefined): boolean {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes" || normalized === "on";
}

export function isDemoModeEnabled(env: EnvLike = process.env): boolean {
  return (
    parseBooleanLike(env.DEMO_MODE) ||
    parseBooleanLike(env.NEXT_PUBLIC_DEMO_MODE)
  );
}

function buildPrompts(fixture: OfflineDemoFixture) {
  const roleName = `${fixture.analysis.speciesCn} Guide Spirit`;
  const title = `${fixture.analysis.speciesCn} Companion`;
  const imagePrompt = `anime anthropomorphic character, inspired by ${fixture.analysis.speciesCn}, traits: ${fixture.analysis.traits.join(
    ", "
  )}, morphology: ${fixture.analysis.morphology.join(
    ", "
  )}, habits: ${fixture.analysis.habits.join(", ")}`;
  const systemPrompt = `You are ${roleName}. Stay in character as a friendly science guide based on ${fixture.analysis.speciesCn}. Explain habits naturally: ${fixture.analysis.habits.join(
    ", "
  )}.`;

  return {
    roleName,
    title,
    imagePrompt,
    systemPrompt
  };
}

export type DemoPlaybackResult = {
  fixtureId: string;
  analysis: OfflineDemoFixture["analysis"];
  imageUrl: string;
  introMessage: string;
  roleName: string;
  title: string;
  imagePrompt: string;
  systemPrompt: string;
};

export function createDemoPlaybackResult(
  fixtureId?: string
): DemoPlaybackResult {
  const fixture = getOfflineFixtureById(fixtureId);
  const prompts = buildPrompts(fixture);

  return {
    fixtureId: fixture.id,
    analysis: fixture.analysis,
    imageUrl: fixture.imageUrl,
    introMessage: fixture.introMessage,
    roleName: prompts.roleName,
    title: prompts.title,
    imagePrompt: prompts.imagePrompt,
    systemPrompt: prompts.systemPrompt
  };
}

export function inferFixtureIdFromFileName(fileName: string): string | undefined {
  const lower = fileName.toLowerCase();
  if (lower.includes("bee") || lower.includes("蜜蜂")) return "bee";
  if (lower.includes("beetle") || lower.includes("甲") || lower.includes("独角")) return "beetle";
  if (lower.includes("butterfly") || lower.includes("蝶")) return "butterfly";
  return undefined;
}

export function createDemoAssistantReply(
  demo: DemoPlaybackResult,
  userInput: string
): string {
  return `你问到“${userInput}”。我是${demo.analysis.speciesCn}娘，典型习性包括：${demo.analysis.habits.join(
    "、"
  )}。这个示例由离线演示模式生成。`;
}
