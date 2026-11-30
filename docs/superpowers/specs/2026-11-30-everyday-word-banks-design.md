# Scene English — Everyday word banks (SRS)

**Date:** 2026-11-30  
**Status:** Approved — partner 2026-11-30  
**Location:** `docs/superpowers/specs/2026-11-30-everyday-word-banks-design.md`  
**Parent designs:** `2026-11-27-scene-english-design.md`, `2026-11-30-wave-a-day-arc-content-design.md`

## Intent and why

Partner wants English for **everyday things they see**. Primary use of word banks: **记单词** (volume + daily coverage), not pedagogical micro-splitting. Scene packs stay for **situational speech**; banks name the world and feed SRS.

Partner feedback (2026-11-30): **18–40 per class is too few**; use their 10-section outline; **do not split further** (e.g. meat vs seafood stay one bank)—enough words that cover daily life is enough.

## Goals

- Ship **日常词库** with **two-level navigation**: 大类 section → 子类 bank.
- Each bank: dense everyday lexicon (see thickness below), glossZh + example, TTS on tap.
- **加入复习** → existing SRS (`createCard` / `upsertCards`); scene loop unchanged.
- Cover **all partner-listed sections and subcategories** in this build (not a stub list).

## Non-goals

- Picture dictionary / IPA required.
- Separate SRS engine.
- Auto-enrolling every bank into SRS on first visit (would explode the due queue).
- Rare specialty jargon (e.g. obscure fish species, fashion runway terms).

## Anti-goals

- Padding scene `vocab[]` with hundreds of nouns.
- Empty category shells marked “即将推出” for this inventory.
- Card id collisions with scene vocab.

## Constraints

- Reuse `VocabItem` (`id`, `phrase`, `glossZh`, `example`).
- Card `sceneId`: `bank:{bankId}` (e.g. `bank:fruits`).
- Global unique `id` across scenes + all banks (`bank-{bankId}-…`).
- JSON under `src/content/word-banks/`.
- L1: names you’d see on labels, menus, packaging, street signs in daily life.

## Approaches

| Approach | Idea | Tradeoff |
|----------|------|----------|
| **1. Category banks + SRS** | Browse + add to SRS | Extra UI; matches breadth goal |
| 2. Thicken scenes only | Nouns inside scenes | Too narrow for this taxonomy |
| 3. Lookup-only | No SRS | Weak retention |

**Chosen:** Approach 1 (partner 2026-11-30).

## Thickness (revised)

| Band | Domains | Floor | Target |
|------|---------|-------|--------|
| **Rich** | Fruits, vegetables, meat/seafood, snacks, drinks, clothes, animals, household/kitchen-bath, stationery, places, sports equipment, hobbies | **≥50** | **55–80** |
| **Standard** | Staples/grains, seasonings, furniture, cleaning, appliances, bedroom, shoes/accessories, cosmetics, body parts, medicine, transport, plants, office electronics, books | **≥40** | **45–65** |
| **Compact** | Colors, shapes, weather, time | **≥30** | **32–45** |

**Builder call:** Bias toward the **high end of target** so daily coverage feels sufficient; still no obscure padding. Do not further subdivide the 30 banks.

**SRS load:** Adding one rich bank (~60 cards) is intentional; index copy should hint「建议按类加入，避免一次全加」。No global “加入全部词库” button in v1.

## Taxonomy inventory (this build — all playable)

### 1. 饮食 Food & Drinks — `food`

| id | titleZh |
|----|---------|
| `fruits` | 水果 |
| `vegetables` | 蔬菜 |
| `staples` | 主食与谷物 |
| `meat-seafood` | 肉蛋水产 |
| `snacks` | 零食甜品 |
| `drinks` | 饮品 |
| `seasonings` | 调味品 |

### 2. 居家 Home — `home`

| id | titleZh |
|----|---------|
| `furniture` | 家具 |
| `kitchen-bath` | 厨卫用品 |
| `cleaning` | 清洁用品 |
| `appliances` | 家电 |
| `bedroom` | 卧室小物 |

### 3. 穿戴美妆 Clothing & Beauty — `wear`

| id | titleZh |
|----|---------|
| `clothes` | 衣物 |
| `shoes-accessories` | 鞋帽配饰 |
| `cosmetics` | 美妆护肤 |

### 4. 人体健康 Body & Health — `health`

| id | titleZh |
|----|---------|
| `body-parts` | 身体部位 |
| `medicine` | 药品医疗 |

### 5. 出行交通 Transportation — `transit`

| id | titleZh |
|----|---------|
| `transport` | 出行交通 |

### 6. 户外自然 Nature — `nature`

| id | titleZh |
|----|---------|
| `plants` | 花草植物 |
| `weather` | 天气天象 |
| `animals` | 动物 |

### 7. 学习办公 Study & Office — `study`

| id | titleZh |
|----|---------|
| `stationery` | 文具 |
| `office-electronics` | 办公电子设备 |
| `books` | 书本资料 |

### 8. 城市场所 Public Places — `city`

| id | titleZh |
|----|---------|
| `places` | 城市场所 |

### 9. 运动休闲 Sports & Hobbies — `play`

| id | titleZh |
|----|---------|
| `sports` | 运动器材 |
| `hobbies` | 爱好娱乐 |

### 10. 基础属性词 Basic Attributes — `basics`

| id | titleZh |
|----|---------|
| `colors` | 颜色 |
| `shapes` | 形状 |
| `time-words` | 时间 |

**Total:** 10 sections · **30 banks**.

## Product shape

### Home

- Link **日常词库** → `/vocab`.
- Day-arc scenes unchanged.

### Index `/vocab`

- Render **sections** (partner titles) with nested bank rows: titleZh, item count, optional 已加入 n/m.
- Tap bank → `/vocab/[bankId]`.

### Detail `/vocab/[bankId]`

- Full list; tap → TTS example.
- **将未加入的词加入复习** (skip ids already in `progress.cards`).
- No per-item toggle required in v1 (can add later).

### Meta model

```ts
type WordBankSectionId =
  | "food" | "home" | "wear" | "health" | "transit"
  | "nature" | "study" | "city" | "play" | "basics";

type WordBankMeta = {
  id: string;
  titleZh: string;
  sectionId: WordBankSectionId;
  sectionTitleZh: string;
  itemCount: number; // derived from pack
};

type WordBank = {
  id: string;
  titleZh: string;
  sectionId: WordBankSectionId;
  items: VocabItem[];
};
```

### Code touchpoints

- `src/content/word-banks/*.json`
- `src/lib/word-banks.ts` — `listWordBankSections()`, `listWordBanks()`, `loadWordBank(id)`
- `src/app/vocab/page.tsx`, `src/app/vocab/[bankId]/page.tsx` + clients
- Tests: 30-id inventory; thickness floors by band; unique ids vs scenes+banks

## Success

- All 30 banks browseable and addable to SRS at the thickness floors above.
- Scene day-arc tests still pass.
- `npm test` / `npm run build` pass.

## Left to the builder

- Exact lemmas per JSON.
- Whether “已加入 n/m” ships in v1 (recommended yes if cheap).
- Chunk commits by section when authoring content.

## Open for partner

None blocking. Taxonomy + thickness locked pending **批准**.
