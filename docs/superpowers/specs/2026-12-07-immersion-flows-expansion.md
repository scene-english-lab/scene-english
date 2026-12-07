# Immersion Flows Expansion — Design & Merge Record

**Date:** 2026-12-07  
**Status:** Implemented  
**Extends:** `2026-12-06-journey-scenes-design.md` (same step/chapter model; no new UI)  
**Location:** `docs/superpowers/specs/2026-12-07-immersion-flows-expansion.md`

## Intent

Add the partner's new 生活沉浸式流程 (14 flows) and 商务沉浸式流程 (12 flows) to the
journey curriculum. Where a new flow is a natural extension of an existing umbrella
scene, merge it as a chapter so no earlier dialogue is lost; otherwise ship it as a new
scene. This keeps the existing journey UX (steps + chapters, vocab → listen → shadow →
summary) unchanged.

## Merge policy applied

- A flow merges when it shares the same real-world setting or relationship with an
  existing umbrella (same venue, same counterpart, same service lifecycle).
- Merging copies every step and turn verbatim; the source pack keeps its own `titleZh`
  as the step's `chapterZh`. Nothing from the survivor is removed or reordered.
- Vocab is unioned by id; listening checks are unioned by id and capped at 12 per pack.
- New/renamed umbrellas get a title in `merge-manifest.json`, which feeds
  `journey-outlines.ts`.

## Life additions

### New scenes (8)

| id | titleZh |
|----|---------|
| `apartment-viewing` | 租房实地看房 |
| `insurance-consult` | 保险线下咨询 |
| `gas-station` | 自助加油机加油 |
| `gift-shop` | 在礼品店挑选伴手礼送人 |
| `wedding-banquet` | 参加婚礼，赴宴 |
| `ski-resort` | 滑雪场滑雪 |
| `appliance-repair` (new) | 家电故障维修与旧家电回收 |
| `bank-branch` (new) | 银行网点办理业务与 ATM 取款 |

### Merged chapters (6)

| survivor | new chapter |
|----------|-------------|
| `visa-center` → 签证中心递交材料与面签 | 签证面签 |
| `clinic-visit` → 诊所就诊、药店购药与处方药 | 在药店购买处方药 |
| `bus` → 公交车乘车与公交卡充值 | 公交卡充值 |
| `parking` → 停车缴费（停车场 / 路边扫码） | 路边停车，扫码缴费 |
| `appliance-repair` | 旧家电回收，上门回收 |
| `bank-branch` | ATM 自助取款 |

## Business additions

### New scenes (5)

| id | titleZh |
|----|---------|
| `concession-negotiation` | 商务谈判，对方提出让步诉求 |
| `product-launch` | 组织线上产品发布会 |
| `headhunter-call` | 对接猎头，沟通新机会 |
| `external-training` | 团队组织外部商务培训 |
| `bid-submission` (new) | 招标投标与中标跟进 |

### Merged chapters (7)

| survivor | new chapter |
|----------|-------------|
| `bid-submission` | 收到招标中标通知 |
| `resignation-handoff` → 离职面谈与团队交接 | 离职面谈 |
| `cross-team-alignment` → 跨部门需求对齐与方案评审 | 内部评审新需求方案 |
| `aftercare-call` → 客户回访与年度服务复盘 | 给客户做年度服务复盘 |
| `receive-visitor` → 商务接待（来访接待与行程安排） | 商务接待，安排客户行程 |
| `request-resources` → 申请项目资源与跨部门预算 | 跨部门申请预算 |
| `send-deliverables` → 客户交付物与商务证明函 | 客户要求出具正式商务证明函 |

## Inventory

- Life: 57 → 65 scenes
- Work: 67 → 72 scenes
- Total: 124 → 137 playable journey packs
- Chapter-only source packs (e.g. `atm-withdrawal`, `exit-interview`) stay on disk and
  out of the home inventory, following the existing absorbed-pack pattern.

## Validation gates

- `npx vitest run` — all packs match synced step titles; ≥14 vocab (no new short
  scenes); ≥4 listening checks; 1–4 turns per step; unique vocab ids across packs.
- `npx tsc --noEmit` — clean.
- `scripts/add-journey-batches.mjs` is idempotent (skips a chapter already merged by
  `chapterZh`) and updates `scripts/merge-manifest.json`.
