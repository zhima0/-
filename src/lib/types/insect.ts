export type InsectAnalysis = {
  speciesCn: string;
  speciesEn?: string;
  confidence: number;
  traits: string[];
  morphology: string[];
  habits: string[];
  safetyNotes?: string[];
};
