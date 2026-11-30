# Day-arc Scene Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship 13 thick, playable day-arc scene packs with grouped home UI and curriculum-ordered “今日推荐”.

**Architecture:** Keep the existing `ScenePack` JSON + session loop. Extend `SceneMeta` with display group fields, register all packs in `content.ts`, author JSON under `src/content/scenes/`, and render home by group. No API or SRS changes.

**Tech Stack:** Next.js App Router, TypeScript, Vitest, JSON scene packs, Tailwind UI already in `HomeClient`.

**Spec:** `docs/superpowers/specs/2026-11-30-wave-a-day-arc-content-design.md`

## Global Constraints

- Per-pack floors (spec): vocab ≥24 (target 28–40), dialogue ≥18 (target 20–30), listeningChecks ≥5 (target 5–8), hintPhrases ≥5, successChecklist ≥3.
- Every dialogue turn and vocab item has Chinese `glossZh`; L1 everyday register (parent design).
- Vocab `id` values are globally unique across all packs (SRS keys).
- All 13 inventory scenes `playable: true`; no stub-only rows for this batch.
- Inventory order (curriculum): `morning-routine`, `breakfast`, `commute`, `restaurant`, `subway`, `shopping`, `directions`, `hotel`, `meeting-schedule`, `meeting-run`, `meeting-notes`, `lunch-chat`, `evening-home`.
- Groups: `morning` 早晨 · `survival` 通勤与生存 · `work` 工作 · `evening` 傍晚.
- Do not change session stage order or roleplay route contract beyond loading any registered `sceneId`.

## Review Focus

- Duplicate vocab `id` across packs → SRS overwrites; test asserts unique ids globally.
- Missing JSON registration → `/session/[id]` 404; test loads every inventory id.
- `generateStaticParams` omits new ids → broken static paths in prod; task updates params from `listScenes()`.
- Empty progress “今日推荐” must still pick first curriculum scene, not hard-coded restaurant forever.
- Thin dialogue that meets count but fails everyday usefulness — human smoke on one morning + one meeting pack after Task 7.

---

## File map

| File | Responsibility |
|------|----------------|
| `src/lib/types.ts` | Add `groupId` / `groupTitleZh` on `SceneMeta` |
| `src/lib/content.ts` | Import packs, `listScenes`, `listSceneGroups`, `recommendSceneId` |
| `src/lib/content.test.ts` | Inventory, floors, unique ids, recommend helper |
| `src/content/scenes/*.json` | One pack per scene id |
| `src/components/HomeClient.tsx` | Grouped list + dynamic 今日推荐 |
| `src/app/session/[sceneId]/page.tsx` | `generateStaticParams` from all playable scenes |
| `README.md` | Mention multi-scene day arc (brief) |

### Task 1: Content registry + meta + tests

**Files:**
- Modify: `src/lib/types.ts`
- Modify: `src/lib/content.ts`
- Modify: `src/lib/content.test.ts`
- Modify: `src/app/session/[sceneId]/page.tsx`
- Create (stubs allowed only inside this task if needed for compile): packs may be filled in later tasks, but **by end of Task 7** all must meet floors. For Task 1, either thicken/create packs in later tasks and temporarily skip floor tests for missing packs — **preferred:** Task 1 only extends types + helper signatures + tests that will fail until packs exist; implement helpers against whatever packs are registered, and register packs as each content task lands.

**Better sequencing for Task 1:** Implement types + pure helpers that take `SceneMeta[]` / `Progress`, update tests for types/helpers with fixtures; full inventory floor test lands in Task 2 after restaurant thickened and grows as packs are added. Simpler approach used below: Task 1 defines API and updates session params; content tasks register packs; Task 7 adds the global floor + uniqueness suite.

**Interfaces:**
- Extends `SceneMeta` with `groupId: "morning" | "survival" | "work" | "evening"` and `groupTitleZh: string`.
- Produces: `listScenes(): SceneMeta[]` (curriculum order, all playable when registered).
- Produces: `listSceneGroups(): { groupId: SceneMeta["groupId"]; groupTitleZh: string; scenes: SceneMeta[] }[]` preserving curriculum order within and across groups.
- Produces: `recommendSceneId(progress: Progress): string` — first scene in `listScenes()` where `!listeningPassL1 || !roleplayDone` for that id (missing progress = incomplete); if all complete, return first scene id.
- Produces: `generateStaticParams` returns `{ sceneId }[]` for every id in `listScenes()`.

- [ ] **Step 1: Extend `SceneMeta` in `types.ts` with `groupId` and `groupTitleZh`**

- [ ] **Step 2: Write failing tests in `content.test.ts`**

```ts
it("recommendSceneId picks first incomplete in curriculum order", () => {
  const progress = { /* version 1 empty scenes */ };
  expect(recommendSceneId(progress)).toBe("morning-routine"); // after morning-routine registered
});

it("listSceneGroups returns four groups in order", () => {
  const groups = listSceneGroups();
  expect(groups.map((g) => g.groupId)).toEqual([
    "morning",
    "survival",
    "work",
    "evening",
  ]);
});
```

Note: Until `morning-routine` exists, use the first currently registered playable id in the assertion, then tighten in Task 3+. **Executor rule:** after Task 3, assertion must be `morning-routine`.

- [ ] **Step 3: Implement `listSceneGroups` and `recommendSceneId` in `content.ts`; keep `restaurant` registered with group `survival` / `通勤与生存`**

- [ ] **Step 4: Change `generateStaticParams` to `listScenes().map((s) => ({ sceneId: s.id }))`**

- [ ] **Step 5: Run `npm test` — pass for helpers with current packs; skip or soft-assert full inventory until Task 7**

- [ ] **Step 6: Commit** `feat: scene groups and recommend helper`

### Task 2: Home UI grouped + 今日推荐

**Files:**
- Modify: `src/components/HomeClient.tsx`
- Modify: `README.md` (one short paragraph on day-arc scenes)

**Interfaces:**
- Consumes: `listSceneGroups`, `recommendSceneId`, `loadScene` or meta title from `listScenes().find`
- Produces: Home shows four `<section>`s with `groupTitleZh`; each scene row unchanged behavior; 今日推荐 title/link use `recommendSceneId(progress)` and that scene’s `titleZh`.

- [ ] **Step 1: Replace single “Wave A” list with `listSceneGroups().map` sections**

- [ ] **Step 2: Wire 今日推荐 to `recommendSceneId` + matching `titleZh` (fallback title from meta while progress null: first scene)**

- [ ] **Step 3: Manual check in browser — groups visible, recommend link opens a session**

- [ ] **Step 4: Commit** `feat: home day-arc scene groups`

### Task 3: Thicken `restaurant` + add `morning-routine` + `breakfast`

**Files:**
- Modify: `src/content/scenes/restaurant.json`
- Create: `src/content/scenes/morning-routine.json`
- Create: `src/content/scenes/breakfast.json`
- Modify: `src/lib/content.ts` (register + metas)

**Interfaces:**
- Each file is a full `ScenePack` meeting Global Constraints floors.
- Vocab ids prefixed by scene id (e.g. `morning-routine-alarm`).
- Register in `packs` and include in `listScenes` metas with correct `groupId`.

- [ ] **Step 1: Expand `restaurant.json` to floors (keep id `restaurant`)**

- [ ] **Step 2: Author `morning-routine.json` and `breakfast.json` to floors**

- [ ] **Step 3: Register both in `content.ts` with groups `morning`**

- [ ] **Step 4: Add test `loadScene("morning-routine").vocab.length >= 24` and same for breakfast + restaurant dialogue `>= 18`**

- [ ] **Step 5: `npm test` PASS**

- [ ] **Step 6: Commit** `content: morning packs and thicker restaurant`

### Task 4: Survival packs — `commute`, `subway`, `shopping`, `directions`, `hotel`

**Files:**
- Create: `src/content/scenes/commute.json`, `subway.json`, `shopping.json`, `directions.json`, `hotel.json`
- Modify: `src/lib/content.ts`

**Interfaces:** Same `ScenePack` floors; groups all `survival`; `commute` may overlap themes with `subway` but **no shared vocab ids**.

- [ ] **Step 1: Author five JSON packs to floors**

- [ ] **Step 2: Register all five as playable in curriculum order after `restaurant` as per Global Constraints**

- [ ] **Step 3: Tests: each `loadScene(id)` meets vocab/dialogue/listening floors**

- [ ] **Step 4: `npm test` PASS**

- [ ] **Step 5: Commit** `content: survival scene packs`

### Task 5: Work packs — meetings + lunch

**Files:**
- Create: `src/content/scenes/meeting-schedule.json`, `meeting-run.json`, `meeting-notes.json`, `lunch-chat.json`
- Modify: `src/lib/content.ts`

**Interfaces:** `ScenePack` floors; `groupId: "work"`. Roleplay system prompts stay in-scene (scheduler / meeting facilitator or colleague / notes follow-up partner / lunch colleague).

- [ ] **Step 1: Author four JSON packs to floors**

- [ ] **Step 2: Register with group `work`**

- [ ] **Step 3: Floor tests for the four ids**

- [ ] **Step 4: `npm test` PASS**

- [ ] **Step 5: Commit** `content: work meeting and lunch packs`

### Task 6: Evening pack — `evening-home`

**Files:**
- Create: `src/content/scenes/evening-home.json`
- Modify: `src/lib/content.ts`

- [ ] **Step 1: Author pack to floors; group `evening`**

- [ ] **Step 2: Register as last curriculum scene**

- [ ] **Step 3: Floor test for `evening-home`**

- [ ] **Step 4: `npm test` PASS**

- [ ] **Step 5: Commit** `content: evening-home pack`

### Task 7: Global content gate + verify

**Files:**
- Modify: `src/lib/content.test.ts`
- Possibly touch: `src/lib/content.ts` if order/meta drift

- [ ] **Step 1: Write tests**

```ts
const INVENTORY = [ /* 13 ids from Global Constraints */ ];

it("lists exactly the day-arc inventory all playable", () => {
  const scenes = listScenes();
  expect(scenes.map((s) => s.id)).toEqual(INVENTORY);
  expect(scenes.every((s) => s.playable)).toBe(true);
});

it("every pack meets thickness floors", () => {
  for (const id of INVENTORY) {
    const s = loadScene(id);
    expect(s.vocab.length).toBeGreaterThanOrEqual(24);
    expect(s.dialogue.length).toBeGreaterThanOrEqual(18);
    expect(s.listeningChecks.length).toBeGreaterThanOrEqual(5);
    expect(s.roleplay.hintPhrases.length).toBeGreaterThanOrEqual(5);
    expect(s.roleplay.successChecklist.length).toBeGreaterThanOrEqual(3);
  }
});

it("vocab ids are unique across packs", () => {
  const seen = new Set<string>();
  for (const id of INVENTORY) {
    for (const v of loadScene(id).vocab) {
      expect(seen.has(v.id)).toBe(false);
      seen.add(v.id);
    }
  }
});
```

- [ ] **Step 2: `npm test` PASS**

- [ ] **Step 3: `npm run build` PASS**

- [ ] **Step 4: Smoke in browser — open `morning-routine` and `meeting-schedule`, skim dialogue length**

- [ ] **Step 5: Commit** `test: day-arc inventory and uniqueness gates`

---

## Spec coverage check

| Spec item | Task |
|-----------|------|
| Approach 1 many focused scenes | 3–6 |
| 13-scene inventory | 7 |
| Thickness floors | 3–7 |
| Home groups | 1–2 |
| 今日推荐 next incomplete | 1–2 |
| Thicken restaurant | 3 |
| Minimal app wiring | 1–2, 7 |
| No CMS / no loop change | respected |
