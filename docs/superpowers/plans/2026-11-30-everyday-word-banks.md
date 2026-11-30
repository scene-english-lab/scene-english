# Everyday Word Banks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a 10-section / 30-bank everyday word library with SRS enrollment, thick enough for daily naming vocabulary.

**Architecture:** JSON word banks under `src/content/word-banks/`, loaded via `word-banks.ts` (parallel to scene `content.ts`). Browse UI at `/vocab` and `/vocab/[bankId]`; **将未加入的词加入复习** uses existing `createCard` / `upsertCards` with `sceneId: "bank:{id}"`. Scene session loop unchanged.

**Tech Stack:** Next.js App Router, TypeScript, Vitest, existing TTS `speak`, localStorage progress.

**Spec:** `docs/superpowers/specs/2026-11-30-everyday-word-banks-design.md`

## Global Constraints

- 30 banks, all playable; no further subcategory splits.
- Thickness floors: Rich ≥50; Standard ≥40; Compact ≥30 (see spec band table).
- Bias toward high end of targets (Rich 55–80, Standard 45–65, Compact 32–45); no obscure padding.
- `VocabItem` shape only; ids `bank-{bankId}-…`; card `sceneId` = `bank:{bankId}`.
- Global unique ids across **all scene vocab + all bank items**.
- No “加入全部词库” button; per-bank add only.
- Memorization-first: volume and daily coverage over micro-taxonomy.

## Review Focus

- Adding a bank twice must not duplicate cards — skip existing `progress.cards[id]`; test in Task 2.
- Bank id typo / missing JSON → `/vocab/[id]` 404; `tryLoadWordBank` + `generateStaticParams` from `listWordBanks()`.
- Scene SRS still works when bank cards exist — due queue merges both; smoke after Task 2.
- Thickness only checked at end while content lands — Task 8 gate must fail if any bank under floor.
- Home still primary for scenes — vocab link must not replace day-arc; visual check Task 2.

---

## File map

| File | Responsibility |
|------|----------------|
| `src/lib/types.ts` | `WordBankSectionId`, `WordBank`, `WordBankMeta` |
| `src/lib/word-banks.ts` | Registry, list sections/banks, load, thickness band helper |
| `src/lib/word-banks.test.ts` | Inventory, floors, uniqueness vs scenes |
| `src/content/word-banks/*.json` | 30 packs |
| `src/app/vocab/page.tsx` | Index |
| `src/app/vocab/[bankId]/page.tsx` | Detail + static params |
| `src/components/VocabIndexClient.tsx` | Sectioned list + counts |
| `src/components/VocabBankClient.tsx` | Items, TTS, add-to-SRS |
| `src/components/HomeClient.tsx` | Link to `/vocab` |
| `README.md` | One line on 日常词库 |

### Thickness band map (exact)

**Rich (≥50):** `fruits`, `vegetables`, `meat-seafood`, `snacks`, `drinks`, `clothes`, `animals`, `kitchen-bath`, `stationery`, `places`, `sports`, `hobbies`  

**Standard (≥40):** `staples`, `seasonings`, `furniture`, `cleaning`, `appliances`, `bedroom`, `shoes-accessories`, `cosmetics`, `body-parts`, `medicine`, `transport`, `plants`, `office-electronics`, `books`  

**Compact (≥30):** `colors`, `shapes`, `weather`, `time-words`

### Section titles (exact)

| sectionId | sectionTitleZh |
|-----------|----------------|
| food | 饮食 |
| home | 居家 |
| wear | 穿戴美妆 |
| health | 人体健康 |
| transit | 出行交通 |
| nature | 户外自然 |
| study | 学习办公 |
| city | 城市场所 |
| play | 运动休闲 |
| basics | 基础属性词 |

### Bank order inside sections (curriculum)

food: fruits, vegetables, staples, meat-seafood, snacks, drinks, seasonings  
home: furniture, kitchen-bath, cleaning, appliances, bedroom  
wear: clothes, shoes-accessories, cosmetics  
health: body-parts, medicine  
transit: transport  
nature: plants, weather, animals  
study: stationery, office-electronics, books  
city: places  
play: sports, hobbies  
basics: colors, shapes, time-words  

---

### Task 1: Types + word-banks module + plumbing test

**Files:**
- Modify: `src/lib/types.ts`
- Create: `src/lib/word-banks.ts`
- Create: `src/lib/word-banks.test.ts`
- Create: minimal JSON only if needed to compile — prefer empty `packs` until content tasks; tests for helpers that do not need full inventory yet.

**Interfaces:**
- Types as in spec (`WordBankSectionId`, `WordBank`, `WordBankMeta`).
- `listWordBankSections(): { sectionId; sectionTitleZh; banks: WordBankMeta[] }[]`
- `listWordBanks(): WordBankMeta[]` (flat, section order)
- `loadWordBank(id: string): WordBank` / `tryLoadWordBank(id): WordBank | null`
- `wordBankThicknessFloor(bankId: string): number` — returns 50 | 40 | 30 from band map
- `BANK_INVENTORY: readonly string[]` — the 30 ids in curriculum order

- [ ] **Step 1: Add types to `types.ts`**

- [ ] **Step 2: Write failing tests** for `wordBankThicknessFloor("fruits") === 50`, `wordBankThicknessFloor("colors") === 30`, `BANK_INVENTORY.length === 30`

- [ ] **Step 3: Implement `word-banks.ts` registry skeleton** (packs may be `{}` until content tasks; `listWordBanks` derives from a static meta table even before JSON exists — **Ruling preferred:** meta table lists all 30; `loadWordBank` throws/null until JSON registered; Task 8 requires all loadable)

- [ ] **Step 4: `npm test -- src/lib/word-banks.test.ts` PASS** for floor helper + inventory length (not full floors yet)

- [ ] **Step 5: Commit** `feat: word bank types and registry skeleton`

### Task 2: Vocab UI + SRS enroll + home link

**Files:**
- Create: `src/app/vocab/page.tsx`, `src/app/vocab/[bankId]/page.tsx`
- Create: `src/components/VocabIndexClient.tsx`, `src/components/VocabBankClient.tsx`
- Modify: `src/components/HomeClient.tsx`
- Modify: `README.md`
- Test: extend `word-banks.test.ts` or add `src/lib/word-banks-srs.test.ts` for enroll helper

**Interfaces:**
- Extract pure `enrollBankItems(progress, bank): { progress; added }` — for each item, if `!progress.cards[item.id]`, `createCard({ id, sceneId: \`bank:${bank.id}\`, phrase, glossZh })`, then `upsertCards`.
- `generateStaticParams` → `listWordBanks().map(b => ({ bankId: b.id }))` (only registered/loadable banks — after Task 8 all 30).
- Index shows sections; detail lists items + button「将未加入的词加入复习」; show 已加入 n/m when progress loaded.
- Home: link「日常词库」near header or before scene groups.

- [ ] **Step 1: Write failing test** `enrollBankItems` adds new cards and second call adds 0`

- [ ] **Step 2: Implement `enrollBankItems` in `word-banks.ts` (or `progress` neighbor)**

- [ ] **Step 3: Build VocabIndexClient + VocabBankClient + pages**

- [ ] **Step 4: Wire HomeClient + README**

- [ ] **Step 5: Manual** — open `/vocab` (empty or partial OK until content); confirm link exists

- [ ] **Step 6: `npm test` PASS; commit** `feat: vocab bank browse and SRS enroll`

### Task 3: Content — 饮食 (7 banks)

**Files:** Create `src/content/word-banks/{fruits,vegetables,staples,meat-seafood,snacks,drinks,seasonings}.json`; register in `word-banks.ts`.

- [ ] **Step 1: Author 7 JSON packs** meeting band floors (fruits/vegetables/meat-seafood/snacks/drinks Rich; staples/seasonings Standard)

- [ ] **Step 2: Register imports in `word-banks.ts`**

- [ ] **Step 3: Tests** `loadWordBank(id).items.length >= floor` for each of the 7

- [ ] **Step 4: `npm test` PASS; commit** `content: food word banks`

### Task 4: Content — 居家 (5 banks)

**Files:** `furniture`, `kitchen-bath`, `cleaning`, `appliances`, `bedroom` JSON + register.

- [ ] **Step 1–4:** Same pattern; kitchen-bath Rich; others Standard; commit `content: home word banks`

### Task 5: Content — 穿戴美妆 + 人体健康 (5 banks)

**Files:** `clothes`, `shoes-accessories`, `cosmetics`, `body-parts`, `medicine`

- [ ] **Step 1–4:** clothes Rich; rest Standard; commit `content: wear and health word banks`

### Task 6: Content — 出行 + 自然 (4 banks)

**Files:** `transport`, `plants`, `weather`, `animals`

- [ ] **Step 1–4:** animals Rich; weather Compact; transport/plants Standard; commit `content: transit and nature word banks`

### Task 7: Content — 学习办公 + 场所 + 运动休闲 (6 banks)

**Files:** `stationery`, `office-electronics`, `books`, `places`, `sports`, `hobbies`

- [ ] **Step 1–4:** stationery/places/sports/hobbies Rich; office-electronics/books Standard; commit `content: study city play word banks`

### Task 8: Content — 基础属性 + global gates

**Files:** `colors`, `shapes`, `time-words` JSON; finalize `word-banks.ts`; tighten `word-banks.test.ts`

- [ ] **Step 1: Author 3 Compact banks (≥30)**

- [ ] **Step 2: Assert** `listWordBanks().map(b => b.id)` equals `BANK_INVENTORY` (30); every `loadWordBank` meets `wordBankThicknessFloor`

- [ ] **Step 3: Assert** all bank item ids unique among themselves and **disjoint from** every `loadScene(id).vocab` id (`DAY_ARC_INVENTORY`)

- [ ] **Step 4: `npm test` PASS; `npm run build` PASS**

- [ ] **Step 5: Smoke** — add fruits to SRS, start a scene session, confirm 复习 can show bank cards if due

- [ ] **Step 6: Commit** `test: word bank inventory and uniqueness gates`

---

## Spec coverage

| Spec item | Task |
|-----------|------|
| Approach 1 banks + SRS | 1–2 |
| 10 sections / 30 banks | 3–8 |
| Thickness bands | 3–8 |
| Home link + /vocab UI | 2 |
| enroll skip existing | 2 |
| No global add-all | 2 |
| Unique ids vs scenes | 8 |
| Scene loop untouched | respected |
