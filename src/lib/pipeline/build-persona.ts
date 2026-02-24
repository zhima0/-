import type { InsectAnalysis } from "../types/insect.ts";
import { renderTemplate } from "../templates/render.ts";

export type PersonaCard = {
  roleName: string;
  title: string;
  catchphrase: string;
  scienceFacts: string[];
  systemPrompt: string;
  imagePrompt: string;
};

function joinList(values: string[]): string {
  if (values.length === 0) {
    return "none";
  }
  return values.join(", ");
}

export async function buildPersona(analysis: InsectAnalysis): Promise<PersonaCard> {
  const roleName = `${analysis.speciesCn} Guide Spirit`;
  const traitsText = joinList(analysis.traits);
  const morphologyText = joinList(analysis.morphology);
  const habitsText = joinList(analysis.habits);

  const imagePrompt = await renderTemplate("image-prompt", {
    speciesCn: analysis.speciesCn,
    traitsText,
    morphologyText,
    habitsText
  });

  const systemPrompt = await renderTemplate("role-system", {
    roleName,
    speciesCn: analysis.speciesCn,
    habitsText,
    morphologyText
  });

  return {
    roleName,
    title: `${analysis.speciesCn} Companion`,
    catchphrase: "Observe carefully, learn gently.",
    scienceFacts: [...analysis.habits],
    systemPrompt,
    imagePrompt
  };
}
