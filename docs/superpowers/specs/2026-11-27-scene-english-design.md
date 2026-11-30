# Scene English — Design

**Date:** 2026-11-27  
**Status:** Active — MVP shipped; builder-check opens listed below  
**Location:** `C:\soft\personal\scene-english\docs\superpowers\specs\2026-11-27-scene-english-design.md`

## Builder calls (settled)

- **Repo path:** `C:\soft\personal\scene-english`
- **Stack:** Next.js (App Router) + TypeScript + Tailwind
- **Persistence v1:** `localStorage` (single learner, no auth)
- **Roleplay v1:** text chat first; LLM via `OPENAI_API_KEY` + OpenAI-compatible API (`OPENAI_BASE_URL` optional)
- **Audio v1:** browser `speechSynthesis` TTS (prefer `en-*` voice)
- **Day-one scene:** Restaurant (订餐) fully end-to-end; then fill Wave A
- **Content authorship (default):** Agent authors Wave A–C scene packs in-repo as JSON; partner only corrects tone/usefulness when trying them. Not a separate CMS in v1.
- **L1 difficulty anchor:** Survival beginner — short turns, high-frequency phrases, Chinese gloss always available, slow TTS first. Matches “日常词有时听不懂 / 听力弱”; restaurant pack is the reference bar for later Wave A packs.
- **Practice surface (default until corrected):** Desktop browser primary; mobile browser should work for the session runner but is not a native app. Progress stays on that browser’s `localStorage` (no sync yet).

## Open (needs partner)

- Monthly LLM budget / which API key they’ll use for ~60 min/day roleplay over ~3 months.
- Confirm or override: practice mainly on desktop vs phone commute.

## Intent and why

Build a **scene-based English practice system** so the partner can, within about **3 months** at **≥1 hour/day**, handle everyday and work spoken English well enough to: get around abroad (transit, shopping, dining, travel), and participate independently in foreign-company-style meetings.

Primary user for v1: **the partner themselves**. Productizing for others is an explicit later phase; v1 should not pay multi-user product tax, but the learning loop should be reusable as a product core later.

Root bottleneck today: **listening** and **everyday vocabulary** (often does not know what common words mean). Speaking for meetings comes after that base.

## Goals

- Organize learning by **real-life scenes** (subway, mall, restaurant, business meeting, etc.), not by grammar chapters.
- Each scene trains a fixed loop: **vocab → listen → shadow → AI roleplay → review**.
- After ~12 weeks of daily use, be able to **use** English in covered scenes with usable fluency (not native-level, not exam scores as the success metric).
- First ship something the partner can use **this week** for daily practice; expand scenes over the 12 weeks.
- Keep a path open to later turn the same loop into a product for other Chinese learners with the same goal profile.

## Non-goals (v1)

- Full IELTS/TOEFL exam prep or grammar textbook coverage.
- Native-level accent training.
- Multi-user accounts, payments, admin CMS, social features.
- Offline-first mobile native apps (iOS/Android stores).
- Perfect studio-recorded human audio for every line (synthetic/TTS acceptable in v1).
- Covering every possible life scene in month one.

## Anti-goals

- A chatbot that only free-talks with no vocab/listening spine — fails the stated bottleneck.
- A huge content dump with no daily session structure — fails the 1-hour habit.
- Building a polished multi-tenant SaaS before the partner can finish a useful week of practice.
- Measuring success only by “words memorized” instead of “can use this scene.”

## Constraints

- **Time:** ≥1 hour/day available; design sessions around ~60 minutes.
- **Timeline:** ~3 months to usable multi-scene proficiency; “越快越好” — prioritize high-frequency scenes ruthlessly.
- **Starting level:** Listening and daily vocab are weak; content must start accessible (slow audio, Chinese glosses, staged difficulty).
- **Primary language of UI:** Chinese explanations; target language English for all practice material.
- **Build context:** Greenfield; no existing repo. Partner will use this themselves first.
- **Later product:** Architecture should not paint us into a corner, but v1 is single-learner.

## Approaches considered

| Approach | Idea | Tradeoff |
|----------|------|----------|
| 1. Content-only scene packs | Vocab, audio, shadowing, quizzes + SRS | Strong for listening/vocab; weak for live meeting/travel talk |
| 2. AI-only scene roleplay | Pick a scene and talk to AI | Good for speaking feel; weak for unknown words and measurable progress |
| **3. Scene learning loop (chosen)** | Vocab → listen → shadow → AI roleplay → review per scene | Matches bottleneck + end goals; more to build; best later product core |

**Chosen:** Approach 3.

## Product shape (decided)

### What it is

A **web app** (desktop + mobile browser) with:

1. A **12-week scene path** (ordered scenes + difficulty tiers).
2. A **daily session runner** that fills ~60 minutes.
3. **Per-scene content packs** (phrases, vocab, dialogues).
4. **Listening + shadowing** using TTS (upgradeable to recorded audio later).
5. **AI roleplay** locked to the current scene and known vocab band.
6. **Spaced repetition** for words/phrases the learner missed or marked hard.

### What a daily session looks like (~60 min)

```
[今日场景: 地铁]
1. 复习卡片          ~10–12 min   (SRS: 词/短句)
2. 学本场新词         ~8–10 min   (中英对照 + 例句听力)
3. 听对话 ×2–3       ~12–15 min  (可调速; 先听后看文本)
4. 跟读 / 影子跟读    ~8–10 min
5. AI 情景对话        ~12–15 min  (同一场景角色; 有提示句)
6. 收工小结           ~3–5 min    (错词进 SRS; 场景熟练度 +1)
```

If the learner has only one block of time, the runner auto-cuts AI roleplay first, never skips SRS + listening on weak days (builder may tune; principle: protect listening/vocab when short on time).

### Scene priority (v1 curriculum spine)

**Wave A (weeks 1–4) — survival + ears**

- Transit / subway / taxi  
- Restaurant / café ordering  
- Shopping / mall / asking price  
- Asking directions / simple help  
- Hotel check-in / basics  

**Wave B (weeks 5–8) — daily + light work**

- Airport / check-in / security (travel)  
- Small talk at work  
- Scheduling / email-verbal (“Can we move the meeting?”)  
- Phone / clarifying what you heard  
- Problem scenes (wrong order, delay, can’t find gate)

**Wave C (weeks 9–12) — meetings + stretch travel**

- Meeting: status update  
- Meeting: asking questions / clarifying  
- Meeting: polite disagreement / “I need more time”  
- Customer or stakeholder short calls  
- Review + mixed-scene drills (random scene AI days)

Builder may rename packs; the wave order and “meetings last, after ears” principle stay.

### Difficulty staging (per scene)

Each scene has tiers:

1. **L1** — slow audio, full Chinese gloss, short turns  
2. **L2** — normal pace, gloss on tap, fuller dialogue  
3. **L3** — AI roleplay with fewer hints; interruptions / numbers / names  

Learner does not unlock L3 roleplay until L1 listening quiz and core vocab pass thresholds (exact numbers left to builder; must exist).

### “熟练” definition (success for a scene)

A scene counts as **usable** when the learner can:

- Recognize ≥80% of that scene’s core phrase list in listening checks, and  
- Complete an AI roleplay for that scene without needing the hint sheet for the main path (ordering food, buying a ticket, giving a 1-minute status, etc.).

Overall 3-month success: **Wave A + B usable**, and **at least two Wave C meeting scenes usable**. Not “every English situation forever.”

### Progress UI (minimal)

- Home: today’s session (one tap start) + streak days.  
- Path: scene list with L1/L2/L3 ticks.  
- Review: due cards count.  
No gamification beyond streak and scene ticks in v1.

### Content format (for builders)

Each scene pack is data (e.g. JSON/MD), roughly:

- `id`, `title_zh`, `wave`, `tier`  
- `vocab[]`: word/phrase, IPA optional, gloss_zh, example sentence, audio key  
- `dialogue[]`: turns with speaker roles, text, gloss_zh  
- `roleplay`: AI system prompt constraints, success checklist, hint phrases  
- `listening_checks`: short items for comprehension

Partner (or later content authors) can add packs without rewriting app code.

### AI roleplay rules

- Roleplay **stays in-scene** (barista stays barista; meeting stays meeting).  
- AI should prefer vocabulary from the current + prior packs; introduce new words sparingly and gloss them.  
- After each session, extract missed/heard-wrong items into SRS.  
- Support **text chat first**; voice input/output if easy with Web Speech / model audio — nice-to-have, not blocker for first usable week.  
- Chinese is allowed for “I don’t understand” meta-help; the practice turns themselves stay English.

### Tech calls (builder may substitute equivalents)

- **Web app**, TypeScript.  
- Simple local or single-user persistence first (localStorage/SQLite/file DB — builder choice); no auth required for v1.  
- TTS for dialogue audio in v1.  
- One LLM API for roleplay + optional “explain this sentence.”  
- Deployable later as a hosted app; v1 can run locally.

Left to builder: exact framework, SRS algorithm details, LLM vendor, folder layout, testing approach.

## Later product (explicitly out of v1 build, but design-compatible)

When productizing:

- Accounts, progress sync, curriculum CMS.  
- Better audio, placement test, more waves.  
- Same loop: vocab → listen → shadow → roleplay → review.

Do not implement these in v1 unless needed for the partner’s own use.

## What’s left to the builder

- Stack, repo scaffolding, SRS implementation details.  
- Exact pass thresholds and session timing knobs.  
- How many seed scene packs ship on day one (minimum: **one fully working Wave A scene** end-to-end, then fill Wave A).  
- Voice I/O vs text-first roleplay.  
- Whether TTS is browser-native or cloud.

## Open items that need the partner (if any after builder check)

See **Open (needs partner)** near the top. Content authorship, L1 bar, and desktop-primary practice are settled as builder defaults above.
