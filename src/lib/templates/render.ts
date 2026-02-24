import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

type TemplateName = "image-prompt" | "role-system";

type RenderValue = string | number | boolean | null | undefined;

type RenderData = Record<string, RenderValue>;

const templateDir = path.dirname(fileURLToPath(import.meta.url));

function stringifyValue(value: RenderValue): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}

function renderText(templateText: string, data: RenderData): string {
  return templateText.replace(/<%-\s*([a-zA-Z0-9_]+)\s*%>/g, (_match, key) =>
    stringifyValue(data[key])
  );
}

export async function renderTemplate(
  templateName: TemplateName,
  data: RenderData
): Promise<string> {
  const templatePath = path.join(templateDir, `${templateName}.ejs`);
  const templateText = await readFile(templatePath, "utf8");
  return renderText(templateText, data);
}
