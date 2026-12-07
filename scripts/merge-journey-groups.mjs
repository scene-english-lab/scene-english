/**
 * Merge related journey scenes into umbrella packs (chapters preserve all steps).
 * Run: node scripts/merge-journey-groups.mjs
 */
import fs from "node:fs";
import path from "node:path";

const scenesDir = path.join("src", "content", "scenes");

/** survivorId <- ordered chapter sources (first source's wave kept unless overridden) */
const GROUPS = [
  {
    id: "hotel",
    titleZh: "酒店入住与客房求助",
    sources: ["hotel", "hotel-phone"],
  },
  {
    id: "swimming",
    titleZh: "游泳馆一天（办卡 / 游泳 / 租借）",
    sources: ["swim-membership", "swimming", "swim-rental"],
  },
  {
    id: "dry-clean",
    titleZh: "干洗全流程",
    wave: "A",
    sources: [
      "dry-clean-dropoff",
      "dry-clean-fabric",
      "dry-clean-home",
      "dry-clean-pickup",
    ],
  },
  {
    id: "rideshare",
    titleZh: "打车 / 网约车（含久等联系司机）",
    sources: ["rideshare", "rideshare-wait"],
  },
  {
    id: "bus",
    titleZh: "公交车乘车（含问路确认线路）",
    sources: ["bus-ask-route", "bus"],
  },
  {
    id: "high-speed-rail",
    titleZh: "火车站高铁（含改签）",
    sources: ["high-speed-rail", "train-reschedule"],
  },
  {
    id: "coffee",
    titleZh: "咖啡馆点单与续杯",
    sources: ["coffee", "cafe-refill"],
  },
  {
    id: "convenience-store",
    titleZh: "便利店购物（含赶车快买）",
    sources: ["convenience-store", "station-snack"],
  },
  {
    id: "clinic-visit",
    titleZh: "诊所就诊与药店购药",
    sources: ["clinic-visit", "pharmacy-symptoms", "pharmacy"],
  },
  {
    id: "parcel-logistics",
    titleZh: "快递物流（取件 / 寄件 / 上门 / 国际）",
    wave: "A",
    sources: [
      "parcel-pickup",
      "send-parcel",
      "courier-home-pickup",
      "intl-parcel",
    ],
  },
  {
    id: "pet-care",
    titleZh: "宠物就诊、购物与美容",
    wave: "A",
    sources: ["pet-clinic", "pet-store", "pet-grooming"],
  },
  {
    id: "property-desk",
    titleZh: "小区物业咨询与报修",
    sources: ["property-desk", "property-water"],
  },
  {
    id: "cake-shop",
    titleZh: "蛋糕店选购与自提",
    sources: ["cake-shop", "cake-pickup"],
  },
  {
    id: "glasses-order",
    titleZh: "眼镜店配镜与取镜",
    sources: ["glasses-order", "glasses-pickup"],
  },
  {
    id: "airport",
    titleZh: "机场乘机（含超重 / 伴手礼 / 延误）",
    sources: ["airport", "airport-overweight", "airport-souvenir", "flight-delay"],
  },
  {
    id: "trade-show",
    titleZh: "商务展会（搭话与展位接待）",
    sources: ["trade-show", "booth-host"],
  },
  {
    id: "supplier-dealings",
    titleZh: "供应商洽谈、质量与逾期",
    wave: "B",
    sources: [
      "negotiate-supplier",
      "compare-quotes",
      "reject-supplier",
      "supplier-quality",
      "supplier-late",
    ],
  },
  {
    id: "team-onboarding",
    titleZh: "新人入职与岗位带教",
    wave: "B",
    sources: ["welcome-newcomer", "first-day", "onboard-colleague"],
  },
  {
    id: "launch-review",
    titleZh: "项目上线评审与上线后反馈",
    sources: ["launch-review", "post-launch-feedback"],
  },
  {
    id: "contracts",
    titleZh: "合同签约、变更与法务确认",
    wave: "B",
    sources: [
      "contract-signing",
      "clarify-contract",
      "contract-amendment",
      "legal-review",
    ],
  },
];

function load(id) {
  const p = path.join(scenesDir, `${id}.json`);
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function mergeGroup(group) {
  const packs = group.sources.map(load);
  const chapterTitles = packs.map((p) => p.titleZh);
  const steps = [];
  for (const pack of packs) {
    for (const step of pack.steps) {
      steps.push({
        ...step,
        chapterZh: pack.titleZh,
      });
    }
  }

  const vocabMap = new Map();
  for (const pack of packs) {
    for (const v of pack.vocab) {
      if (!vocabMap.has(v.id)) vocabMap.set(v.id, v);
    }
  }

  const checks = [];
  const seenCheck = new Set();
  for (const pack of packs) {
    for (const c of pack.listeningChecks) {
      if (seenCheck.has(c.id)) continue;
      seenCheck.add(c.id);
      checks.push(c);
    }
  }
  // Cap at 8, prefer spread across packs
  const capped = checks.slice(0, 8);

  const wave =
    group.wave ??
    packs.find((p) => p.id === group.id)?.wave ??
    packs[0].wave;

  return {
    pack: {
      id: group.id,
      titleZh: group.titleZh,
      wave,
      vocab: [...vocabMap.values()],
      steps,
      listeningChecks: capped,
    },
    absorbed: group.sources.filter((s) => s !== group.id),
    chapterTitles,
    stepTitles: steps.map((s) => s.titleZh),
  };
}

const absorbedAll = new Set();
const survivors = [];

for (const group of GROUPS) {
  const { pack, absorbed, stepTitles } = mergeGroup(group);
  fs.writeFileSync(
    path.join(scenesDir, `${pack.id}.json`),
    JSON.stringify(pack, null, 2) + "\n",
  );
  for (const a of absorbed) absorbedAll.add(a);
  survivors.push({
    id: pack.id,
    titleZh: pack.titleZh,
    wave: pack.wave,
    stepTitles,
    absorbed,
  });
  console.log(
    `merged ${pack.id} ← ${group.sources.join(" + ")} (${pack.steps.length} steps, ${pack.vocab.length} vocab)`,
  );
}

fs.writeFileSync(
  path.join("scripts", "merge-manifest.json"),
  JSON.stringify({ survivors, absorbed: [...absorbedAll].sort() }, null, 2) +
    "\n",
);
console.log("wrote scripts/merge-manifest.json; absorbed", absorbedAll.size);
