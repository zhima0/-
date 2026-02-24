import type { InsectAnalysis } from "../types/insect.ts";

function makeSvgDataUri(label: string, bgHex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="100%" height="100%" fill="${bgHex}"/><text x="40" y="90" font-size="42" fill="#3a514b">${label}</text><text x="40" y="150" font-size="24" fill="#4a5c4a">Offline Demo Fixture</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export type OfflineDemoFixture = {
  id: string;
  label: string;
  analysis: InsectAnalysis;
  imageUrl: string;
  introMessage: string;
};

export const OFFLINE_DEMO_FIXTURES: OfflineDemoFixture[] = [
  {
    id: "butterfly",
    label: "蝶娘示例",
    analysis: {
      speciesCn: "凤蝶",
      confidence: 0.95,
      traits: ["翠绿翼纹", "轻盈飞行", "昼行性", "花丛访蜜"],
      morphology: ["宽大前翅", "尾状后翅", "棒状触角"],
      habits: ["白天活动", "偏好花蜜", "常在花园和林缘出现"]
    },
    imageUrl: makeSvgDataUri("Butterfly Girl", "#e8f5e9"),
    introMessage:
      "你好，我是凤蝶娘。白天我会在花丛里活动，喜欢沿着有花蜜的路线巡游。"
  },
  {
    id: "bee",
    label: "蜂娘示例",
    analysis: {
      speciesCn: "蜜蜂",
      confidence: 0.96,
      traits: ["黄黑条纹", "群体协作", "授粉能力强", "采集花蜜"],
      morphology: ["绒毛胸部", "透明膜翅", "后足花粉篮"],
      habits: ["日间采集", "社会分工明显", "依赖蜂巢协作"]
    },
    imageUrl: makeSvgDataUri("Bee Girl", "#fff9c4"),
    introMessage:
      "你好，我是蜜蜂娘。我们分工明确，外勤会采集花蜜和花粉，再带回蜂巢。"
  },
  {
    id: "beetle",
    label: "甲虫娘示例",
    analysis: {
      speciesCn: "独角仙",
      confidence: 0.92,
      traits: ["硬质鞘翅", "角状突起", "夜行倾向", "力量感强"],
      morphology: ["厚实前胸", "坚硬外骨骼", "强壮足节"],
      habits: ["傍晚活跃", "偏好树液", "幼虫期在腐殖质中发育"]
    },
    imageUrl: makeSvgDataUri("Beetle Girl", "#dcedc8"),
    introMessage:
      "你好，我是独角仙娘。黄昏后我更活跃，常在树干附近寻找树液。"
  }
];

export function getOfflineFixtureById(
  fixtureId: string | undefined
): OfflineDemoFixture {
  const normalized = String(fixtureId ?? "").trim().toLowerCase();
  return (
    OFFLINE_DEMO_FIXTURES.find((item) => item.id === normalized) ??
    OFFLINE_DEMO_FIXTURES[0]
  );
}
