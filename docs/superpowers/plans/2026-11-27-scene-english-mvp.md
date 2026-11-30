# Scene English MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a local web app where one daily ~60-minute session can run the full loop on the Restaurant scene: SRS review → new vocab → listen → shadow → AI roleplay → summary.

**Architecture:** Next.js App Router app. Scene packs are static JSON under `content/scenes/`. Client session runner steps through stages. Progress and SRS cards live in `localStorage`. Roleplay calls a Route Handler that proxies an OpenAI-compatible chat API. Listening/shadowing use browser TTS.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS, localStorage, Web Speech API (`speechSynthesis`), OpenAI-compatible chat completions.

**Spec:** `docs/superpowers/specs/2026-11-27-scene-english-design.md`

## Global Constraints

- UI chrome in Chinese; practice material in English.
- No auth, no multi-user, no payments in MVP.
- Protect listening/vocab when shortening a session: cut AI roleplay first.
- AI roleplay must stay in-scene and prefer pack vocabulary.
- Single day-one complete scene: `restaurant` (Wave A). Other Wave A scenes can be stubs or follow-on tasks.

## Review Focus

- Empty/missing `OPENAI_API_KEY`: roleplay shows a clear Chinese error, other stages still work.
- TTS unavailable: listen/shadow show fallback text-only with a notice, session continues.
- Corrupt `localStorage` progress: app resets to empty progress without crashing.
- Roleplay user message in Chinese asking for translation: AI may gloss, but keeps the scenario in English for practice turns.
- Learner skips ahead before L1 listening pass: L3 roleplay stays locked.

## File structure

```
content/scenes/restaurant.json          # scene pack data
src/lib/types.ts                        # ScenePack, Progress, SrsCard types
src/lib/content.ts                      # loadScene(id), listScenes()
src/lib/srs.ts                          # dueCards, reviewCard, schedule
src/lib/progress.ts                     # load/save progress, scene unlock helpers
src/lib/session.ts                      # buildSessionPlan(progress, scene) → stages
src/app/api/roleplay/route.ts           # POST chat proxy
src/app/page.tsx                        # home: start today + streak + path ticks
src/app/session/[sceneId]/page.tsx      # session runner UI
src/components/stages/*.tsx             # VocabReview, NewVocab, Listen, Shadow, Roleplay, Summary
```

---

### Task 1: Scaffold + scene types + restaurant pack

**Files:**
- Create: Next.js app at repo root (existing `docs/` kept)
- Create: `src/lib/types.ts`
- Create: `content/scenes/restaurant.json`
- Create: `src/lib/content.ts`
- Test: `src/lib/content.test.ts`

**Interfaces:**
- Produces: `loadScene(id: string): ScenePack`, `listScenes(): SceneMeta[]`
- Produces: `ScenePack` with `id`, `titleZh`, `wave`, `vocab[]`, `dialogue[]`, `roleplay`, `listeningChecks[]`

- [ ] **Step 1: Scaffold Next.js + Tailwind + vitest (or node:test) in `C:\soft\personal\scene-english`, preserving `docs/`**

- [ ] **Step 2: Write failing test `loadScene("restaurant")` returns id `restaurant` and ≥12 vocab items**

- [ ] **Step 3: Add `types.ts`, `restaurant.json` (L1 dialogue: order food, ask for bill; Chinese glosses), `content.ts`**

- [ ] **Step 4: Run test — expect PASS**

- [ ] **Step 5: Commit** `feat: scaffold app and restaurant scene pack`

---

### Task 2: Progress + SRS

**Files:**
- Create: `src/lib/srs.ts`
- Create: `src/lib/progress.ts`
- Test: `src/lib/srs.test.ts`, `src/lib/progress.test.ts`

**Interfaces:**
- Consumes: vocab ids from `ScenePack`
- Produces: `loadProgress(): Progress`, `saveProgress(p: Progress): void`
- Produces: `getDueCards(progress, now): SrsCard[]`, `reviewCard(card, rating, now): SrsCard`
- Produces: `recordListeningPass(sceneId, tier)`, `isRoleplayUnlocked(sceneId): boolean`

- [ ] **Step 1: Failing tests — new card due immediately; `again` reschedules sooner than `good`; corrupt JSON loads as empty Progress**

- [ ] **Step 2: Implement simple SM-2-lite or interval ladder in `srs.ts`; `localStorage` key `scene-english.progress.v1` in `progress.ts` (guard SSR)**

- [ ] **Step 3: Tests PASS**

- [ ] **Step 4: Commit** `feat: add progress store and SRS scheduling`

---

### Task 3: Session plan + home page

**Files:**
- Create: `src/lib/session.ts`
- Modify: `src/app/page.tsx`
- Test: `src/lib/session.test.ts`

**Interfaces:**
- Produces: `buildSessionPlan(scene: ScenePack, progress: Progress): SessionStage[]`
- Stages in order: `srs` → `newVocab` → `listen` → `shadow` → `roleplay` → `summary`
- When `remainingMinutes` hint &lt; 45, omit `roleplay`

- [ ] **Step 1: Failing test — full plan has 6 stages; short plan drops roleplay**

- [ ] **Step 2: Implement `session.ts`; home page shows 今日场景, streak, link to `/session/restaurant`, scene ticks**

- [ ] **Step 3: Tests PASS; manual smoke home renders**

- [ ] **Step 4: Commit** `feat: session plan and home dashboard`

---

### Task 4: Listen + shadow stages (TTS)

**Files:**
- Create: `src/lib/tts.ts`
- Create: `src/components/stages/ListenStage.tsx`
- Create: `src/components/stages/ShadowStage.tsx`
- Create: `src/components/stages/NewVocabStage.tsx`
- Create: `src/components/stages/VocabReviewStage.tsx`
- Modify: `src/app/session/[sceneId]/page.tsx`

**Interfaces:**
- Produces: `speak(text: string, rate?: number): Promise<void>`, `stopSpeaking(): void`
- Listen: play dialogue (default hide transcript until “显示文本”); listening check questions; on pass call `recordListeningPass`
- Shadow: play line-by-line; user taps “下一句”

- [ ] **Step 1: Implement TTS helper with unavailable fallback flag**

- [ ] **Step 2: Wire session page to step through vocab review → new vocab → listen → shadow**

- [ ] **Step 3: Manual check — restaurant dialogue speaks; transcript toggle works**

- [ ] **Step 4: Commit** `feat: vocab listen and shadow stages`

---

### Task 5: AI roleplay + summary

**Files:**
- Create: `src/app/api/roleplay/route.ts`
- Create: `src/components/stages/RoleplayStage.tsx`
- Create: `src/components/stages/SummaryStage.tsx`
- Create: `.env.example`
- Modify: session page to include roleplay + summary

**Interfaces:**
- `POST /api/roleplay` body: `{ sceneId, messages: {role, content}[] }` → `{ reply: string }`
- System prompt from `scene.roleplay` + vocab allow-list instruction
- Missing API key → 503 with Chinese message
- Summary: show missed words added to SRS; bump scene tick; return home CTA

- [ ] **Step 1: Implement route + RoleplayStage (text chat); lock if listening not passed**

- [ ] **Step 2: Summary writes SRS + progress; `.env.example` documents `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`**

- [ ] **Step 3: Manual E2E without key (stages 1–4 + clear error on roleplay); with key full loop**

- [ ] **Step 4: Commit** `feat: AI roleplay and session summary`

---

### Task 6: Polish path + README

**Files:**
- Create: `README.md`
- Optional stubs: `content/scenes/subway.json` etc. listed on home as 未解锁/即将推出
- Modify: home path UI for Wave A list

- [ ] **Step 1: README in Chinese — how to `npm install`, `npm run dev`, set env, daily use**

- [ ] **Step 2: Show Wave A scene list; only `restaurant` playable**

- [ ] **Step 3: Commit** `docs: README and wave-A path placeholders`

---

## Spec coverage check

| Spec item | Task |
|-----------|------|
| Scene loop vocab→listen→shadow→roleplay→review | 3–5 |
| ~60 min session structure | 3 |
| Wave A restaurant first | 1 |
| SRS | 2 |
| Chinese UI | 3–5 |
| TTS audio v1 | 4 |
| AI in-scene | 5 |
| Single user local | 2 |
| Cut roleplay when short | 3 |
| Later waves / product | out of MVP (stubs in 6) |
