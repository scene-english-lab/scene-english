/**
 * One-off batch: merge the 2026-12-07 life/business journey additions into
 * existing umbrella packs and register survivors in merge-manifest.json.
 *
 * Chapter sources are kept on disk (like earlier absorbed packs); only their
 * steps/vocab/checks are copied into the survivor with chapterZh labels.
 *
 * Run: node scripts/add-journey-batches.mjs
 * Then: node scripts/sync-outlines-from-scenes.mjs && node scripts/regen-scene-packs.mjs
 */
import fs from "node:fs";
import path from "node:path";

const scenesDir = path.join("src", "content", "scenes");

const MERGES = [
  // Life additions
  {
    id: "appliance-repair",
    titleZh: "家电故障维修与旧家电回收",
    sources: ["appliance-recycle"],
  },
  {
    id: "bank-branch",
    titleZh: "银行网点办理业务与 ATM 取款",
    sources: ["atm-withdrawal"],
  },
  { id: "visa-center", titleZh: "签证中心递交材料与面签", sources: ["visa-interview"] },
  {
    id: "clinic-visit",
    titleZh: "诊所就诊、药店购药与处方药",
    sources: ["prescription-pharmacy"],
  },
  { id: "bus", titleZh: "公交车乘车与公交卡充值", sources: ["bus-card-topup"] },
  { id: "parking", titleZh: "停车缴费（停车场 / 路边扫码）", sources: ["roadside-parking"] },
  // Business additions
  {
    id: "bid-submission",
    titleZh: "招标投标与中标跟进",
    sources: ["bid-award"],
  },
  {
    id: "resignation-handoff",
    titleZh: "离职面谈与团队交接",
    sources: ["exit-interview"],
  },
  {
    id: "cross-team-alignment",
    titleZh: "跨部门需求对齐与方案评审",
    sources: ["requirement-review"],
  },
  {
    id: "aftercare-call",
    titleZh: "客户回访与年度服务复盘",
    sources: ["annual-service-review"],
  },
  {
    id: "receive-visitor",
    titleZh: "商务接待（来访接待与行程安排）",
    sources: ["client-itinerary"],
  },
  {
    id: "request-resources",
    titleZh: "申请项目资源与跨部门预算",
    sources: ["budget-approval"],
  },
  {
    id: "send-deliverables",
    titleZh: "客户交付物与商务证明函",
    sources: ["business-certificate"],
  },
];

const NEW_STANDALONE = [
  "apartment-viewing",
  "appliance-repair",
  "bank-branch",
  "insurance-consult",
  "gas-station",
  "gift-shop",
  "wedding-banquet",
  "ski-resort",
  "bid-submission",
  "concession-negotiation",
  "product-launch",
  "headhunter-call",
  "external-training",
];

const MAX_CHECKS = 12;

function load(id) {
  return JSON.parse(
    fs.readFileSync(path.join(scenesDir, `${id}.json`), "utf8"),
  );
}

function write(pack) {
  fs.writeFileSync(
    path.join(scenesDir, `${pack.id}.json`),
    JSON.stringify(pack, null, 2) + "\n",
  );
}

const manifest = JSON.parse(
  fs.readFileSync(path.join("scripts", "merge-manifest.json"), "utf8"),
);
const absorbed = new Set(manifest.absorbed);
const survivors = new Map(manifest.survivors.map((s) => [s.id, s]));

for (const group of MERGES) {
  const survivor = load(group.id);
  const before = survivor.steps.length;
  survivor.titleZh = group.titleZh;

  for (const sourceId of group.sources) {
    const source = load(sourceId);
    const already = survivor.steps.some(
      (s) => s.chapterZh === source.titleZh,
    );
    if (already) {
      console.log(`skip ${group.id} <- ${sourceId} (already merged)`);
      continue;
    }
    survivor.steps.push(
      ...source.steps.map((step) => ({
        ...step,
        chapterZh: source.titleZh,
      })),
    );

    const vocabIds = new Set(survivor.vocab.map((v) => v.id));
    for (const v of source.vocab) {
      if (!vocabIds.has(v.id)) {
        vocabIds.add(v.id);
        survivor.vocab.push(v);
      }
    }

    const checkIds = new Set(survivor.listeningChecks.map((c) => c.id));
    for (const c of source.listeningChecks) {
      if (!checkIds.has(c.id)) {
        checkIds.add(c.id);
        survivor.listeningChecks.push(c);
      }
    }
    absorbed.add(sourceId);
  }

  survivor.listeningChecks = survivor.listeningChecks.slice(0, MAX_CHECKS);
  write(survivor);
  console.log(
    `merged ${group.id} (+${survivor.steps.length - before} steps, ${survivor.steps.length} total, ${survivor.vocab.length} vocab, ${survivor.listeningChecks.length} checks)`,
  );

  const existing = survivors.get(group.id);
  survivors.set(group.id, {
    id: group.id,
    titleZh: survivor.titleZh,
    wave: survivor.wave,
    stepTitles: survivor.steps.map((s) => s.titleZh),
    absorbed: [
      ...new Set([...(existing?.absorbed ?? []), ...group.sources]),
    ],
  });
}

for (const id of NEW_STANDALONE) {
  if (survivors.has(id)) continue;
  const pack = load(id);
  survivors.set(id, {
    id,
    titleZh: pack.titleZh,
    wave: pack.wave,
    stepTitles: pack.steps.map((s) => s.titleZh),
    absorbed: [],
  });
}

const out = {
  survivors: [...survivors.values()],
  absorbed: [...absorbed].sort(),
};
fs.writeFileSync(
  path.join("scripts", "merge-manifest.json"),
  JSON.stringify(out, null, 2) + "\n",
);
console.log(`updated merge-manifest.json (${out.survivors.length} survivors)`);
