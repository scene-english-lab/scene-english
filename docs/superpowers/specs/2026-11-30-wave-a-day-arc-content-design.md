# Scene English — Day-arc scene packs (content expansion)

**Date:** 2026-11-30  
**Status:** Approved — partner 2026-11-30  
**Location:** `docs/superpowers/specs/2026-11-30-wave-a-day-arc-content-design.md`  
**Parent design:** `docs/superpowers/specs/2026-11-27-scene-english-design.md`

## Intent and why

Partner tried the MVP and found **too few scenes and too thin vocab/dialogue**. They want practice material that mirrors a **real weekday**: wake → breakfast → commute → survival errands → work meetings → lunch chat → go home — with **thick, everyday** phrases and dialogues, not short demo scripts.

Root product goal unchanged: listening + usable everyday/work speech via scene loops. This doc only expands **curriculum content + home grouping**; the session runner loop stays the same.

## Goals

- Unlock and ship **playable** packs for former Wave A stubs (subway, shopping, directions, hotel) plus restaurant thickened.
- Add a **day-arc** set of scenes (morning routine through evening) and **meeting workflow** scenes (invite / in-meeting / minutes follow-up).
- Each pack: dense **high-frequency phrases**, a **long naturalistic dialogue**, listening checks, and roleplay config — so one scene feels like real life, not a sample.
- Home UI groups scenes so the day arc is obvious (not a flat locked list).

## Non-goals

- New stages, voice input, CMS, difficulty L2/L3 UI, or progress sync.
- Grammar chapters, exam prep, or native-level accent coaching.
- Shipping Wave C stretch scenes beyond the meeting trio in this batch.
- Changing SRS algorithm or session stage order.

## Anti-goals

- One giant “whole day” pack that cannot be finished in ~60 minutes.
- Padding with rare/idiomatic fluff that beginners cannot reuse tomorrow.
- Unlocking scenes in the UI without complete `ScenePack` JSON (vocab + dialogue + checks + roleplay).

## Constraints

- Keep existing `ScenePack` JSON shape (`src/lib/types.ts`); no schema break unless a builder call adds an optional `group` field for home UI.
- L1 bar from parent design: short turns, Chinese glosses, high-frequency language; restaurant pack remains the **tone** reference, not the **length** reference (length increases).
- Session still ~60 min: thicker packs mean more shadowing time; OK for dedicated days; do not change auto-cut rules in this work.
- Content authored in-repo as JSON; partner corrects tone when trying.
- Tests that assert restaurant vocab count / scene list must be updated.

## Approaches

| Approach | Idea | Tradeoff |
|----------|------|----------|
| 1. Many focused day-arc scenes | One scene ≈ one life beat; thick dialogue per beat | More files; clearest progress and session length |
| 2. Few mega-packs | Morning / work / evening giants | Fewer files; sessions too long; hard to mark “usable” |
| 3. Only thicken survival five | Fastest | Misses wake/meeting/lunch/home request |

**Chosen:** Approach 1 (partner confirmed 2026-11-30).

## Curriculum shape

### Home groups (display only)

1. **早晨** — wake, breakfast  
2. **通勤与生存** — commute, restaurant, subway, shopping, directions, hotel  
3. **工作** — schedule meeting, in meeting, minutes follow-up, lunch small talk  
4. **傍晚** — leave work / commute home / evening wind-down  

Waves in data can stay `A`/`B` for compatibility, or map loosely: morning+survival ≈ A, work+evening ≈ B. **Builder call:** store optional `groupId` + `groupTitleZh` on `SceneMeta` (or parallel config in `content.ts`) so home can render sections without hardcoding every id twice.

### Scene inventory (this batch — all playable)

| id | titleZh | group | Notes |
|----|---------|-------|-------|
| `morning-routine` | 起床穿衣 | 早晨 | Alarm, get up, clothes, leave home |
| `breakfast` | 吃早饭 | 早晨 | Home/café breakfast ordering & chat |
| `commute` | 通勤上班 | 通勤与生存 | Bus/subway/taxi blend; overlap OK with subway |
| `restaurant` | 餐厅点餐 | 通勤与生存 | Existing; thicken |
| `subway` | 地铁通勤 | 通勤与生存 | Was stub |
| `shopping` | 商场购物 | 通勤与生存 | Was stub |
| `directions` | 问路求助 | 通勤与生存 | Was stub |
| `hotel` | 酒店入住 | 通勤与生存 | Was stub |
| `meeting-schedule` | 订会议与邀请 | 工作 | Calendar, invite, reschedule |
| `meeting-run` | 开会发言 | 工作 | Status, clarify, polite pushback (light) |
| `meeting-notes` | 会议纪要跟进 | 工作 | Summary, action items, follow-up |
| `lunch-chat` | 午饭闲聊 | 工作 | Cafeteria / with colleagues |
| `evening-home` | 下班回家 | 傍晚 | Leave office, transit home, evening plans |

**Out of this batch (later):** airport, phone clarifying, full Wave C stakeholder calls — remain parent-design backlog.

### Per-pack thickness targets

| Field | Target | Floor |
|-------|--------|-------|
| `vocab` | 28–40 items | ≥24 |
| `dialogue` | 20–30 turns | ≥18 |
| `listeningChecks` | 5–8 items | ≥5 |
| `roleplay.hintPhrases` | 6–10 | ≥5 |
| `roleplay.successChecklist` | 3–6 beats | ≥3 |

Dialogue style: multi-beat micro-scenes inside one file (e.g. alarm → bathroom → clothes → door), everyday register, Chinese `glossZh` on every turn. Prefer reusable chunks (“Can you speak a bit slower?”) where natural.

Restaurant: expand in place to meet the same targets (do not leave the thin MVP script).

### App wiring (minimal code)

- Add JSON under `src/content/scenes/*.json`.
- Register all packs in `src/lib/content.ts`; `listScenes()` returns ordered metas with `playable: true` for this inventory.
- Update `HomeClient` to render by group (section headings).
- Update “今日推荐” to prefer next incomplete playable scene (builder may keep restaurant as default if simpler — **builder call:** recommend first incomplete in curriculum order).
- Extend/adjust unit tests (`content.test.ts` etc.) for new ids and floors.
- No change to `/api/roleplay` beyond loading any valid `sceneId`.

## Success

- Partner can open home and see grouped day-arc scenes, all listed scenes enterable.
- Each scene completes full loop with noticeably thicker vocab/dialogue than current restaurant MVP.
- `npm test` and `npm run build` pass.

## Left to the builder

- Exact phrase wording inside each JSON.
- Whether `commute` vs `subway` share some phrases (dedupe ids across packs; SRS keys are global by vocab `id`).
- Exact home copy for group titles.
- Whether to bump `Progress.version` (not required if schema of progress unchanged).

## Open for partner (only if they care)

None blocking. Optional later: preferred city/dialect flavor (US vs UK spelling); default assume general international English as in restaurant pack.
