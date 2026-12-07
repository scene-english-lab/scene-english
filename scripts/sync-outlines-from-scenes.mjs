/**
 * Rebuild journey-outlines.ts from inventory + scene JSON on disk.
 * Run after merge-journey-groups.mjs
 */
import fs from "node:fs";
import path from "node:path";

const manifest = JSON.parse(
  fs.readFileSync(path.join("scripts", "merge-manifest.json"), "utf8"),
);
const absorbed = new Set(manifest.absorbed);
const survivorMeta = Object.fromEntries(
  manifest.survivors.map((s) => [s.id, s]),
);

const LIFE_BASE = [
  "airport",
  "subway",
  "hotel",
  "business-meal",
  "rideshare",
  "coffee",
  "office-tour",
  "dinner-farewell",
  "buffet",
  "cinema",
  "swimming",
  "parcel-logistics",
  "dry-clean",
  "haircut",
  "gym",
  "park-photo",
  "bus",
  "supermarket",
  "mall-restroom",
  "mall-clerk",
  "coach-bus",
  "high-speed-rail",
  "convenience-store",
  "buy-umbrella",
  "pet-care",
  "house-cleaning",
  "cake-shop",
  "bar",
  "ask-restroom",
  "lost-and-found",
  "ferry",
  "glasses-order",
  "property-desk",
  "parking",
  "florist",
  "photo-studio",
  "swim-rental", // absorbed into swimming - remove
  "print-shop",
  "pharmacy", // absorbed
  "clinic-visit",
  "visa-center",
  "camping-gear",
  "bike-repair",
  "visitor-center",
  "crowded-elevator",
  "phone-repair",
  "station-lost-found",
  "ev-charging",
  "birthday-party",
  "beach",
  "library-borrow",
  "library-return",
  "rental-car",
  "flight-delay", // absorbed into airport
  "food-delivery",
  "shared-bike",
  "restaurant-replace",
  "amusement-queue",
  "luggage-locker",
  "museum",
];

// Clean life list: explicit final inventory after merge
const LIFE_SCENE_IDS = [
  "airport",
  "subway",
  "hotel",
  "business-meal",
  "rideshare",
  "coffee",
  "office-tour",
  "dinner-farewell",
  "buffet",
  "cinema",
  "swimming",
  "parcel-logistics",
  "dry-clean",
  "haircut",
  "gym",
  "park-photo",
  "bus",
  "supermarket",
  "mall-restroom",
  "mall-clerk",
  "coach-bus",
  "high-speed-rail",
  "convenience-store",
  "buy-umbrella",
  "pet-care",
  "house-cleaning",
  "cake-shop",
  "bar",
  "ask-restroom",
  "lost-and-found",
  "ferry",
  "glasses-order",
  "property-desk",
  "parking",
  "florist",
  "photo-studio",
  "print-shop",
  "clinic-visit",
  "visa-center",
  "camping-gear",
  "bike-repair",
  "visitor-center",
  "crowded-elevator",
  "phone-repair",
  "station-lost-found",
  "ev-charging",
  "birthday-party",
  "beach",
  "library-borrow",
  "library-return",
  "rental-car",
  "food-delivery",
  "shared-bike",
  "restaurant-replace",
  "amusement-queue",
  "luggage-locker",
  "museum",
  "apartment-viewing",
  "appliance-repair",
  "bank-branch",
  "insurance-consult",
  "gas-station",
  "gift-shop",
  "wedding-banquet",
  "ski-resort",
];

const WORK_SCENE_IDS = [
  "manager-1on1",
  "cross-team-alignment",
  "weekly-sync",
  "disagree-in-meeting",
  "teams-invite",
  "client-delay",
  "mini-presentation",
  "negative-feedback",
  "ask-for-support",
  "interview",
  "report-mistake",
  "async-timezone",
  "ask-to-repeat",
  "time-off-handoff",
  "trade-show",
  "team-onboarding",
  "contracts",
  "chase-payment",
  "supplier-dealings",
  "send-invitation",
  "event-checkin",
  "project-retro",
  "timezone-standup",
  "report-good-news",
  "announce-policy",
  "partner-visit",
  "leave-meeting-early",
  "send-deliverables",
  "performance-talk",
  "brainstorm",
  "outsource-handoff",
  "farewell-visitor",
  "chair-project-meeting",
  "performance-annual",
  "product-demo",
  "handle-complaint",
  "request-delay",
  "busy-help-request",
  "business-phone",
  "pantry-chat",
  "temp-leave-msg",
  "wait-to-speak",
  "follow-up-quote",
  "request-resources",
  "client-lunch",
  "reply-email",
  "receive-visitor",
  "meeting-minutes",
  "decline-extra-work",
  "timezone-schedule",
  "interview-questions",
  "thank-colleague",
  "elevator-boss",
  "client-change-req",
  "network-glitch",
  "resignation-handoff",
  "aftercare-call",
  "escalate-risk",
  "event-setup",
  "confirm-verbal",
  "interview-as-interviewer",
  "weekly-report",
  "launch-review",
  "meeting-record",
  "refuse-discount",
  "expense-claim",
  "holiday-greeting",
  "bid-submission",
  "concession-negotiation",
  "product-launch",
  "headhunter-call",
  "external-training",
];

const TITLE_OVERRIDES = Object.fromEntries(
  manifest.survivors.map((s) => [s.id, s.titleZh]),
);

const FALLBACK_TITLES = {
  subway: "地铁乘坐流程",
  "business-meal": "餐厅商务简餐流程",
  "office-tour": "接待外籍同事参观公司",
  "dinner-farewell": "商务聚餐告别流程",
  buffet: "自助餐厅就餐",
  cinema: "去电影院看电影",
  haircut: "去理发店剪头发",
  gym: "去健身房锻炼",
  "park-photo": "在公园散步，请别人帮忙拍照",
  supermarket: "去超市购物",
  "mall-restroom": "在商场卫生间",
  "mall-clerk": "在商场问导购商品",
  "coach-bus": "乘坐长途大巴",
  "buy-umbrella": "雨天买雨伞",
  "house-cleaning": "上门家政预约，保洁上门",
  bar: "在酒吧和朋友小坐",
  "ask-restroom": "问路，找公共卫生间",
  "lost-and-found": "丢失物品，在商场服务台求助",
  ferry: "坐船轮渡",
  parking: "在停车场停车缴费",
  florist: "花店买花",
  "photo-studio": "照相馆拍照",
  "print-shop": "去打印店打印复印资料",
  "visa-center": "去签证中心递交材料",
  "camping-gear": "露营装备店采购",
  "bike-repair": "自行车维修店修车",
  "visitor-center": "在景区游客中心咨询",
  "crowded-elevator": "乘坐电梯遇到拥挤",
  "phone-repair": "手机维修店检修手机",
  "station-lost-found": "去车站失物招领处寻找物品",
  "ev-charging": "在自助充电桩给电动车充电",
  "birthday-party": "参加朋友生日聚会",
  beach: "海边沙滩游玩",
  "library-borrow": "公共图书馆借书",
  "library-return": "公共图书馆还书",
  "rental-car": "出差抵达外地，租车",
  "food-delivery": "叫外卖，电话沟通配送",
  "shared-bike": "共享单车开锁、骑行、停车",
  "restaurant-replace": "在餐厅要求更换菜品",
  "amusement-queue": "游乐园游玩项目排队",
  "luggage-locker": "在商场自助寄存柜存放行李",
  museum: "参观博物馆",
  "manager-1on1": "和经理 1:1 一对一沟通",
  "cross-team-alignment": "跨部门对齐需求会议",
  "weekly-sync": "项目进度同步周会",
  "disagree-in-meeting": "会议上提出不同意见",
  "teams-invite": "线上 Teams 发起会议邀约",
  "client-delay": "向客户同步项目延期",
  "mini-presentation": "简短项目汇报",
  "negative-feedback": "收到上级负面反馈",
  "ask-for-support": "请别的团队帮忙支持工作",
  interview: "外企线上面试流程",
  "report-mistake": "发现工作出错，主动上报补救",
  "async-timezone": "和海外跨时区同事协作留言",
  "ask-to-repeat": "会议上没听清，请求对方重复",
  "time-off-handoff": "申请休假，交接工作",
  "chase-payment": "催客户回款",
  "send-invitation": "对外发送商务邀请函",
  "event-checkin": "商务活动签到接待",
  "project-retro": "项目结束，做项目复盘会",
  "timezone-standup": "和跨时区客户开早会",
  "report-good-news": "主动向领导汇报项目利好消息",
  "announce-policy": "给团队发布新的工作规范通知",
  "partner-visit": "商务出差，和当地合作方约线下拜访",
  "leave-meeting-early": "线上会议，需要临时提前离场",
  "send-deliverables": "给客户发送项目交付物",
  "performance-talk": "绩效谈话，主动提出自己想要承担更多任务",
  brainstorm: "团队内部头脑风暴会",
  "outsource-handoff": "对接第三方外包团队",
  "farewell-visitor": "商务送别来访客户",
  "chair-project-meeting": "线下主持一场项目会议",
  "performance-annual": "绩效一对一沟通（年度复盘）",
  "product-demo": "给客户做线上产品演示",
  "handle-complaint": "收到客户投诉，安抚并处理",
  "request-delay": "跨团队请求延期交付",
  "busy-help-request": "收到同事发来的求助，但是自己很忙",
  "business-phone": "商务电话沟通",
  "pantry-chat": "在茶水间偶遇外籍同事闲聊",
  "temp-leave-msg": "写消息通知团队自己要临时请假",
  "wait-to-speak": "会议中，你想发言，但是别人正在讲",
  "follow-up-quote": "对外发送报价方案之后跟进客户",
  "request-resources": "向领导申请增加项目资源",
  "client-lunch": "线下和客户一起吃商务午餐",
  "reply-email": "收到邮件，需要回复确认",
  "receive-visitor": "在办公室接待来访的外部合作方",
  "meeting-minutes": "会议结束之后，写会议纪要同步团队",
  "decline-extra-work": "想要拒绝别人提出的额外工作请求",
  "timezone-schedule": "和海外同事确认时差，约定开会时间",
  "interview-questions": "参加英文面试，反问面试官问题",
  "thank-colleague": "同事在工作中帮了你，你当面表达感谢",
  "elevator-boss": "在电梯里碰到公司高层领导",
  "client-change-req": "客户临时变更需求",
  "network-glitch": "线上会议，自己这边网络卡顿",
  "resignation-handoff": "给团队做离职交接",
  "aftercare-call": "给客户做售后回访电话",
  "escalate-risk": "内部跨部门同步风险升级",
  "event-setup": "商务活动前，和供应商确认现场布置",
  "confirm-verbal": "收到客户发来的口头需求，书面确认",
  "interview-as-interviewer": "面试候选人，作为面试官",
  "weekly-report": "团队周报收集汇总",
  "meeting-record": "商务线上会议，需要录制会议",
  "refuse-discount": "客户提出降价，但是公司无法给到折扣",
  "expense-claim": "出差报销，和财务核对报销单据",
  "holiday-greeting": "给合作方发送节日商务问候",
};

function loadScene(id) {
  return JSON.parse(
    fs.readFileSync(path.join("src", "content", "scenes", `${id}.json`), "utf8"),
  );
}

const allIds = [...LIFE_SCENE_IDS, ...WORK_SCENE_IDS];
for (const id of allIds) {
  if (absorbed.has(id)) {
    throw new Error(`inventory still contains absorbed id: ${id}`);
  }
  if (!fs.existsSync(path.join("src", "content", "scenes", `${id}.json`))) {
    throw new Error(`missing scene file: ${id}.json`);
  }
}

const stepBlocks = [];
const titleEntries = [];

for (const id of allIds) {
  const scene = loadScene(id);
  const title =
    TITLE_OVERRIDES[id] ??
    FALLBACK_TITLES[id] ??
    scene.titleZh;
  const key = id.includes("-") || /^\d/.test(id) ? `"${id}"` : id;
  const steps = scene.steps.map((s) => `    ${JSON.stringify(s.titleZh)},`).join("\n");
  stepBlocks.push(`  ${key}: [\n${steps}\n  ],`);
  titleEntries.push(`  ${key}: ${JSON.stringify(title)},`);
}

function listLiteral(ids) {
  return ids.map((id) => `  ${JSON.stringify(id)},`).join("\n");
}

const out = `/** Canonical step titleZh lists — synced from scene JSON after merges. */

export const JOURNEY_STEP_TITLES: Record<string, readonly string[]> = {
${stepBlocks.join("\n")}
};

export const LIFE_SCENE_IDS = [
${listLiteral(LIFE_SCENE_IDS)}
] as const;

export const WORK_SCENE_IDS = [
${listLiteral(WORK_SCENE_IDS)}
] as const;

export const JOURNEY_INVENTORY_IDS = [
  ...LIFE_SCENE_IDS,
  ...WORK_SCENE_IDS,
] as const;

export const SCENE_TITLE_ZH: Record<string, string> = {
${titleEntries.join("\n")}
};
`;

fs.writeFileSync(path.join("src", "lib", "journey-outlines.ts"), out);
console.log(
  "synced outlines:",
  LIFE_SCENE_IDS.length,
  "life +",
  WORK_SCENE_IDS.length,
  "work =",
  allIds.length,
);
