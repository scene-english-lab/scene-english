# Journey Scenes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship journey-shaped scene packs (steps + click TTS) with vocab/listen/shadow only, starting with subway as the playable golden sample.

**Architecture:** Replace flat `dialogue` with `steps[]` on `ScenePack`. Session plan drops roleplay. Listen/Shadow navigate by step. Curriculum lists only playable journey scenes (`subway` first) under `life` | `work` groups.

**Tech Stack:** Next.js App Router, TypeScript, Tailwind, Vitest, browser speechSynthesis TTS

**Spec:** `docs/superpowers/specs/2026-12-06-journey-scenes-design.md`

## Global Constraints

- Partner step `titleZh` strings locked in spec appendix (subway: 13 steps).
- No roleplay in default session plan; no video requirement.
- Browser TTS; Chinese gloss on every turn.
- Do not commit unless the partner asks (partner git rule overrides plan commit steps — skip commit steps).
- Only list playable journey packs on home.

## Review Focus

- Session with zero due cards still runs newVocab → listen → shadow → summary (no roleplay).
- `loadScene("subway")` has exactly 13 steps with appendix titles in order.
- Clicking a line speaks that line only; playing a step speaks that step’s turns in order.
- Home recommend uses listening pass only (roleplay no longer gates completion).
- Old day-arc scene ids are not listed; orphan progress keys ignored.

---

### Task 1: Types + session plan without roleplay

**Files:**
- Modify: `src/lib/types.ts`
- Modify: `src/lib/session.ts`
- Modify: `src/lib/session.test.ts`

**Interfaces:**
- Produces: `JourneyStep { id, titleZh, turns: DialogueTurn[] }`; `ScenePack` has `steps: JourneyStep[]`, no required `dialogue` or `roleplay`; `SceneGroupId = "life" | "work"`
- Produces: `buildSessionPlan` kinds never include `"roleplay"`

- [ ] **Step 1: Write failing session tests** — plan kinds equal `["srs","newVocab","listen","shadow","summary"]` when due cards exist and 60 min; never contain `roleplay` even at 60 min; without due cards omit `srs`.

- [ ] **Step 2: Run** `npx vitest run src/lib/session.test.ts` — expect FAIL

- [ ] **Step 3: Update types + `buildSessionPlan`** — drop roleplay from `FULL`; make `roleplay` optional on pack if still referenced elsewhere temporarily

- [ ] **Step 4: Run** `npx vitest run src/lib/session.test.ts` — expect PASS

---

### Task 2: Content curriculum = subway only (journey)

**Files:**
- Modify: `src/lib/content.ts`
- Modify: `src/lib/content.test.ts`
- Create: `src/content/scenes/subway.json` (rewrite in Task 4; stub steps OK for compile after Task 1)
- Modify: `src/lib/progress.ts` / recommend completion if needed in content.ts

**Interfaces:**
- Produces: `JOURNEY_INVENTORY = ["subway"]` (expand later); `listScenes` returns only those; groups `life` / `work` with titles `生活 & 出差` / `外企商务`
- Produces: `recommendSceneId` returns first scene where `!listeningPassL1` (ignore `roleplayDone`)
- Produces: helper `flattenSteps(scene): DialogueTurn[]` in `content.ts` or small `src/lib/journey.ts`

- [ ] **Step 1: Rewrite content tests** for journey inventory, two groups, recommend on listening only, thickness: vocab ≥20, steps.length === 13 for subway, listeningChecks ≥4, no roleplay required

- [ ] **Step 2: Run** `npx vitest run src/lib/content.test.ts` — expect FAIL

- [ ] **Step 3: Implement curriculum + flatten helper**; keep importing only `subway` for now (park other JSON imports)

- [ ] **Step 4: Run** content + session tests — PASS once subway stub has 13 empty-enough steps OR after Task 4; if stub needed, minimal 13 steps with one turn each temporarily then Task 4 replaces

---

### Task 3: Listen + Shadow journey UI + session runner cleanup

**Files:**
- Modify: `src/components/stages/ListenStage.tsx`
- Modify: `src/components/stages/ShadowStage.tsx`
- Modify: `src/components/SessionRunner.tsx`
- Modify: `src/components/stages/SummaryStage.tsx`
- Modify: `src/components/HomeClient.tsx`

**Interfaces:**
- Consumes: `scene.steps`
- Listen: step pager; play line / play step / play all (slow+normal); show text; checks at end
- Shadow: props `steps: JourneyStep[]`; show step title; line-by-line within journey order
- SessionRunner: no RoleplayStage branch; Summary without roleplay line; Home copy without 情景对话; ticks show 听 only

- [ ] **Step 1: Implement ListenStage** against `steps` (remove `dialogue` usage)

- [ ] **Step 2: Implement ShadowStage** against `steps`

- [ ] **Step 3: Wire SessionRunner + Summary + Home**

- [ ] **Step 4: Run** `npx vitest run` — PASS (UI smoke via types/tests)

---

### Task 4: Author subway golden pack

**Files:**
- Modify: `src/content/scenes/subway.json`

**Interfaces:**
- 13 steps, `titleZh` exact from spec A2; ~20–35 vocab; 4–6 listening checks; 1–4 turns/step; speakers You/Staff/Sign/Announcement/Passenger as needed

- [ ] **Step 1: Write full subway.json**

- [ ] **Step 2: Run** `npx vitest run src/lib/content.test.ts` — assert step titles match appendix order

- [ ] **Step 3: Run full** `npx vitest run` — PASS

---

## Execution note

Partner chose **Native / 直接开干**. Skip git commits unless asked. After all tasks: one verification pass; optional whole-branch review.
