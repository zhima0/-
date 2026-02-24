import type { InsectAnalysis } from "../../types/insect.ts";

export type VisionAnalyzeInput = {
  file: File;
};

export interface VisionProvider {
  analyze(input: VisionAnalyzeInput): Promise<InsectAnalysis>;
}
