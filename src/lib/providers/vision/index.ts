import { MockVisionProvider } from "./mock-vision.provider.ts";
import type { VisionProvider } from "./types.ts";

export function getVisionProvider(_runtimeConfig?: Record<string, unknown>): VisionProvider {
  return new MockVisionProvider();
}
