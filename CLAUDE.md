# CLAUDE.md — Rules for building CUE

You are helping build **CUE**, an AI cricket companion that tells fans who can't watch every ball **when to look up**. It's a Dream11 hiring assignment, judged on: problem identification, fan understanding, originality, use of AI, UI/design and execution.

Read `docs/00_IDEA.md`, `docs/01_PRD.md`, `docs/02_DESIGN_SYSTEM.md` and `docs/03_ARCHITECTURE.md` before any large task. Those docs are the source of truth; if a prompt conflicts with them, ask.

## Product rules
1. **Math decides, AI narrates.** Every number, alert and timing decision comes from `src/engine/` (pure, tested TypeScript). The LLM only writes text from a state object. Never let AI output change match state.
2. Every piece of AI text goes through `src/ai/validate.ts`. If any number isn't in the state, use the template fallback.
3. AI is **cache-first**: `public/ai-cache/` → `/api/narrate` → template fallback. The demo must work with the API down.
4. Data is a **replay of a real match** (Cricsheet). Label it in the UI. Label shot maps "illustrative".
5. No betting language, no fantasy picks, no "you should bet/pick". No real team or league logos.

## Code rules
- TypeScript strict. No `any` unless commented with the reason.
- `src/engine/` must not import React, three or anything with side effects. Every engine function gets a Vitest test.
- Components are small (< 150 lines). Put shared tokens in `src/styles/tokens.css`; don't hard-code hex values in components.
- State lives in Zustand (`src/store/useMatch.ts`). Don't prop-drill the match state more than 2 levels.
- The API key exists only in `api/` via `process.env.ANTHROPIC_API_KEY`. Never import it client-side. Never commit `.env*`.
- Check the current Anthropic model names and SDK usage in the docs before writing `api/narrate.ts`; don't guess.

## Design rules
- Follow `docs/02_DESIGN_SYSTEM.md` exactly: tokens, fonts, motion easing.
- "Calm by default, loud only when it matters": intensity scales with `tension`.
- The lime `--cue` accent is reserved for Radar / look-up moments.
- Every new element animates in (Framer Motion). Respect `prefers-reduced-motion`.
- Mobile-first: check 390 px for every screen you touch.
- Design loading, empty and error states (skeletons, not spinners).

## 3D rules
- React Three Fiber plus drei. Clamp DPR to `[1, 1.75]`. Use `<PerformanceMonitor>` to degrade gracefully.
- Instancing for repeated meshes (crowd). < 60k triangles per scene.
- Dispose of geometries and materials on unmount. Lazy-load 3D scenes with `React.lazy` plus Suspense.
- Provide a non-WebGL fallback.

## Workflow rules
- Before coding a feature, state a short plan (files to touch, tests to add), then do it.
- After each feature: run `npm run typecheck && npm test && npm run build`. Fix every error before saying it's done.
- Commit after each working step with a clear message (`feat(radar): …`, `fix(engine): …`).
- Don't add dependencies beyond the stack in `03_ARCHITECTURE.md` without asking.
- Don't delete or rewrite working features while doing unrelated work.
- If something is ambiguous, ask one clear question rather than guessing.

## Commands
```
npm run dev        # local dev
npm run test       # vitest
npm run typecheck  # tsc --noEmit
npm run build      # production build
npx tsx scripts/convert-cricsheet.ts <in> <out>
npx tsx scripts/precompute-ai.ts <match.json>
```
