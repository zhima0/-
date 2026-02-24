# Insect Anthro UI Redesign Design Doc

## 1. Scope and Goal

Redesign the contest app into a high-impact, judge-friendly "anime anthropomorphic" experience while preserving reliability.  
The product must still support the existing four-stage demo flow (upload -> analyze -> generate -> chat), add API input capability for real providers, and remain easy for others to clone and deploy.

## 2. Locked Decisions (Approved)

1. Visual direction: Japanese light-cute anthropomorphic style.
2. API configuration mode: dual mode.
   - User-provided runtime config from settings page.
   - Server `.env` fallback if runtime config is missing.
3. Sharing mode: public GitHub repository.
4. Delivery cadence: 7-day stable incremental delivery.

## 3. Information Architecture

### 3.1 Pages

1. `/` Main demo stage page.
2. `/settings` Provider and API configuration page.
3. Existing markdown docs remain source of setup/deployment truth (`README.md`, `docs/*`).

### 3.2 Main Page (`/`) Zones

1. Hero bar: title, value proposition, quick actions (`One-click demo`, `Settings`).
2. Stage tracker: Upload, Analyze, Persona, Chat.
3. Main stage panel: active step interaction and generated outputs.
4. Evidence panel: extracted traits, prompts, provider info, latency, error traces.
5. Footer status strip: mode (Demo/Online), provider snapshot, recover actions.

### 3.3 Settings Page (`/settings`) Zones

1. Provider selectors for Vision, Image, Chat.
2. API key and endpoint forms.
3. Save/reset local config.
4. Connection/validation feedback area.
5. Security notes for public repo users.

## 4. Visual System

Based on `ui-ux-pro-max` generated design system:

1. Style: Claymorphism-inspired playful cards with rounded corners and soft depth.
2. Core palette:
   - Primary: `#4F46E5`
   - Secondary: `#818CF8`
   - CTA: `#F97316`
   - Background: `#EEF2FF`
   - Text: `#1E1B4B`
3. Typography:
   - Heading: Baloo 2
   - Body: Noto Sans SC (primary Chinese readability)
   - Optional decorative: Comic Neue (limited usage)
4. Motion rules:
   - 150-300ms transitions.
   - Respect `prefers-reduced-motion`.
   - At most 1-2 emphasis animations per view.
5. Accessibility baseline:
   - 4.5:1 text contrast.
   - Visible focus ring (`focus-visible`).
   - No emoji-as-icon for functional controls.

## 5. Runtime Config and Provider Model

### 5.1 Runtime Config Merge Priority

1. Request-level runtime config (`/settings` local values carried in request body/form field).
2. Server environment variables (`process.env`).
3. Existing mock/demo fallback.

### 5.2 Config Shape

```ts
type RuntimeConfig = {
  mode?: "demo" | "online";
  visionProvider?: "mock" | "gemini";
  imageProvider?: "mock" | "novelai";
  chatProvider?: "mock" | "gemini" | "deepseek";
  geminiApiKey?: string;
  deepseekApiKey?: string;
  novelAiApiKey?: string;
  novelAiImageEndpoint?: string;
};
```

### 5.3 Security Rules

1. Do not persist secrets to repository files.
2. Settings page stores values in browser local storage only.
3. Docs strongly recommend `.env` for production and shared deployments.
4. Runtime config payload is optional and only used when user explicitly enables online mode.

## 6. Provider Wiring Expectations

1. Keep `mock` paths as stable fallback.
2. Keep existing NovelAI path and make it runtime-config aware.
3. Implement minimal usable online chat provider paths:
   - DeepSeek (OpenAI-compatible endpoint).
   - Gemini chat endpoint.
4. Errors must be explicit and actionable (missing key, bad response, timeout).

## 7. Testing Strategy

1. Unit tests:
   - New theme token and style contracts.
   - Runtime config parsing, validation, and merge priority.
   - Provider selector behavior from runtime config.
2. Route tests:
   - Analyze/generate/chat routes accept runtime config and preserve fallback behavior.
3. E2E/flow tests:
   - Existing four-stage flow remains intact.
   - Settings-to-main integration behavior.
4. Full gate:
   - `pnpm lint && pnpm test && pnpm playwright test`.

## 8. Delivery Plan (7 Days)

1. Day 1-2: UI shell redesign and new visual tokens.
2. Day 3: Runtime config model and local settings storage.
3. Day 4: Provider runtime integration and validation feedback.
4. Day 5: Public deployment and clone/deploy documentation hardening.
5. Day 6: Full regression and accessibility polish.
6. Day 7: Demo script finalization and release readiness check.

## 9. Success Criteria

1. Judge can run complete demo with one click in demo mode.
2. User can input API settings and run online provider path without code edits.
3. Public GitHub readers can clone, configure, and deploy with docs only.
4. Full verification command passes before release.
