import type { RuntimeConfig } from "./runtime.ts";

export const SETTINGS_STORAGE_KEY = "insect-anthro-settings-v1";
export const PRESET_STORAGE_KEY = "insect-anthro-presets-v1";

export type RuntimePreset = {
  name: string;
  config: Partial<RuntimeConfig>;
  updatedAt: string;
};

export function loadRuntimeConfigFromStorage(): Partial<RuntimeConfig> {
  if (typeof window === "undefined") return {};

  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return {};

    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Partial<RuntimeConfig>) : {};
  } catch {
    return {};
  }
}

export function saveRuntimeConfigToStorage(config: Partial<RuntimeConfig>): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(config));
}

function normalizePreset(value: unknown): RuntimePreset | null {
  if (!value || typeof value !== "object") return null;

  const candidate = value as Partial<RuntimePreset>;
  if (typeof candidate.name !== "string" || !candidate.name.trim()) return null;
  if (!candidate.config || typeof candidate.config !== "object") return null;

  return {
    name: candidate.name.trim(),
    config: candidate.config as Partial<RuntimeConfig>,
    updatedAt:
      typeof candidate.updatedAt === "string" && candidate.updatedAt
        ? candidate.updatedAt
        : new Date(0).toISOString()
  };
}

export function loadRuntimePresetsFromStorage(): RuntimePreset[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(PRESET_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((item) => normalizePreset(item))
      .filter((item): item is RuntimePreset => item !== null);
  } catch {
    return [];
  }
}

export function saveRuntimePresetsToStorage(presets: RuntimePreset[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(presets));
}
