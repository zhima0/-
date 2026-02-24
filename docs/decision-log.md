# Decision Log

## 2026-02-24 - Judge Demo UX First
- Decision: prioritize showcase interaction polish before deployment polish.
- Reason: competition context values stable and fast on-stage demonstration.
- Scope: add guided control bar and quick prompts, keep existing API/provider architecture unchanged.

## 2026-02-24 - Reference Strategy
- Decision: keep inspiration-aware but purpose-first implementation.
- Reason: external `walkeatround` repositories were not retrievable from current environment network.
- Constraint: no feature drift; preserve original core flow and educational role-play objective.

## 2026-02-24 - Borrowed from guide.md
- Decision: adopt `导出/导入配置` in settings page.
- Reason: judges can quickly restore known-good API config profiles.
- Decision: adopt `测试 API 连接` action in settings page.
- Reason: explicit pre-demo readiness check reduces failure risk.

## 2026-02-24 - Multi Preset Management
- Decision: add local preset profiles for API/provider combinations.
- Reason: competition demos need quick switching among fallback plans (demo, online-a, online-b).
- Scope: browser local storage only; no server-side persistence.
