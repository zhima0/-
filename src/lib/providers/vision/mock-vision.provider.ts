import type { InsectAnalysis } from "../../types/insect.ts";
import type { VisionAnalyzeInput, VisionProvider } from "./types.ts";

const FIXTURES: InsectAnalysis[] = [
  {
    speciesCn: "凤蝶",
    speciesEn: "Papilio",
    confidence: 0.93,
    traits: ["黑黄配色", "后翅尾突", "昼行", "访花吸蜜"],
    morphology: ["宽大翅面", "尾状突起", "触角棒状"],
    habits: ["白天活动", "常见于花丛", "幼虫寄主植物明确"],
    safetyNotes: ["无主动攻击性"]
  },
  {
    speciesCn: "蜜蜂",
    speciesEn: "Honey Bee",
    confidence: 0.95,
    traits: ["黄褐条纹", "群居", "采蜜授粉", "社会性分工"],
    morphology: ["体表绒毛", "透明膜翅", "后足花粉篮"],
    habits: ["白天采集花蜜", "群体协作", "巢内分工明显"],
    safetyNotes: ["受刺激可能蜇刺"]
  },
  {
    speciesCn: "独角仙",
    speciesEn: "Rhinoceros Beetle",
    confidence: 0.91,
    traits: ["硬质鞘翅", "角状突起", "夜行倾向", "腐殖质环境活动"],
    morphology: ["厚实前胸", "强壮足节", "高光泽鞘翅"],
    habits: ["夜间活动较多", "喜树液或发酵果实", "幼虫土中发育"],
    safetyNotes: ["可安全观察，避免挤压"]
  }
];

function pickFixture(fileName: string): InsectAnalysis {
  const lower = fileName.toLowerCase();
  if (lower.includes("bee")) return FIXTURES[1];
  if (lower.includes("beetle")) return FIXTURES[2];
  return FIXTURES[0];
}

export class MockVisionProvider implements VisionProvider {
  async analyze(input: VisionAnalyzeInput): Promise<InsectAnalysis> {
    return pickFixture(input.file.name || "");
  }
}
