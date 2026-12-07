import type { SceneGroupId } from "@/lib/types";

export type SceneCategoryDef = {
  id: string;
  titleZh: string;
  sceneIds: readonly string[];
};

/** Life scenes grouped for the category page. Keep every life scene in exactly one list. */
export const LIFE_CATEGORIES: SceneCategoryDef[] = [
  {
    id: "transport",
    titleZh: "交通出行",
    sceneIds: [
      "airport",
      "subway",
      "rideshare",
      "bus",
      "coach-bus",
      "high-speed-rail",
      "ferry",
      "parking",
      "ev-charging",
      "rental-car",
      "shared-bike",
      "gas-station",
      "station-lost-found",
      "luggage-locker",
    ],
  },
  {
    id: "food",
    titleZh: "餐饮美食",
    sceneIds: [
      "business-meal",
      "coffee",
      "buffet",
      "bar",
      "dinner-farewell",
      "food-delivery",
      "restaurant-replace",
      "cake-shop",
    ],
  },
  {
    id: "shopping",
    titleZh: "购物消费",
    sceneIds: [
      "supermarket",
      "convenience-store",
      "mall-clerk",
      "buy-umbrella",
      "glasses-order",
      "florist",
      "gift-shop",
      "camping-gear",
    ],
  },
  {
    id: "home",
    titleZh: "居家生活",
    sceneIds: [
      "hotel",
      "house-cleaning",
      "property-desk",
      "apartment-viewing",
      "appliance-repair",
      "dry-clean",
      "parcel-logistics",
      "pet-care",
    ],
  },
  {
    id: "health",
    titleZh: "医疗健康",
    sceneIds: ["clinic-visit", "insurance-consult", "gym", "swimming"],
  },
  {
    id: "leisure",
    titleZh: "休闲娱乐",
    sceneIds: [
      "cinema",
      "park-photo",
      "museum",
      "beach",
      "amusement-queue",
      "ski-resort",
      "library-borrow",
      "library-return",
      "visitor-center",
    ],
  },
  {
    id: "services",
    titleZh: "生活服务",
    sceneIds: [
      "bank-branch",
      "visa-center",
      "print-shop",
      "photo-studio",
      "phone-repair",
      "bike-repair",
      "lost-and-found",
      "mall-restroom",
      "ask-restroom",
      "haircut",
    ],
  },
  {
    id: "social",
    titleZh: "社交与接待",
    sceneIds: [
      "office-tour",
      "birthday-party",
      "wedding-banquet",
      "crowded-elevator",
    ],
  },
];

/** Work scenes grouped for the category page. Keep every work scene in exactly one list. */
export const WORK_CATEGORIES: SceneCategoryDef[] = [
  {
    id: "meetings",
    titleZh: "会议与汇报",
    sceneIds: [
      "weekly-sync",
      "disagree-in-meeting",
      "mini-presentation",
      "ask-to-repeat",
      "leave-meeting-early",
      "brainstorm",
      "chair-project-meeting",
      "wait-to-speak",
      "meeting-minutes",
      "weekly-report",
      "meeting-record",
      "timezone-standup",
    ],
  },
  {
    id: "clients",
    titleZh: "客户与商务",
    sceneIds: [
      "client-delay",
      "partner-visit",
      "send-deliverables",
      "farewell-visitor",
      "product-demo",
      "handle-complaint",
      "follow-up-quote",
      "client-lunch",
      "receive-visitor",
      "client-change-req",
      "aftercare-call",
      "confirm-verbal",
      "refuse-discount",
      "holiday-greeting",
      "concession-negotiation",
    ],
  },
  {
    id: "projects",
    titleZh: "项目与交付",
    sceneIds: [
      "report-mistake",
      "report-good-news",
      "outsource-handoff",
      "launch-review",
      "project-retro",
      "escalate-risk",
    ],
  },
  {
    id: "people",
    titleZh: "人事与团队",
    sceneIds: [
      "manager-1on1",
      "negative-feedback",
      "interview",
      "time-off-handoff",
      "team-onboarding",
      "announce-policy",
      "performance-talk",
      "performance-annual",
      "interview-questions",
      "resignation-handoff",
      "interview-as-interviewer",
      "headhunter-call",
      "external-training",
    ],
  },
  {
    id: "finance",
    titleZh: "合同与财务",
    sceneIds: [
      "contracts",
      "chase-payment",
      "supplier-dealings",
      "expense-claim",
      "bid-submission",
      "request-resources",
    ],
  },
  {
    id: "events",
    titleZh: "市场与活动",
    sceneIds: [
      "trade-show",
      "send-invitation",
      "event-checkin",
      "event-setup",
      "product-launch",
    ],
  },
  {
    id: "office",
    titleZh: "日常办公",
    sceneIds: [
      "teams-invite",
      "business-phone",
      "pantry-chat",
      "temp-leave-msg",
      "reply-email",
      "timezone-schedule",
      "elevator-boss",
      "network-glitch",
    ],
  },
  {
    id: "collaboration",
    titleZh: "沟通协作",
    sceneIds: [
      "cross-team-alignment",
      "ask-for-support",
      "async-timezone",
      "request-delay",
      "busy-help-request",
      "decline-extra-work",
      "thank-colleague",
    ],
  },
];

export function categoryDefsFor(groupId: SceneGroupId): SceneCategoryDef[] {
  return groupId === "life" ? LIFE_CATEGORIES : WORK_CATEGORIES;
}

export function sceneCategoryFor(
  groupId: SceneGroupId,
  sceneId: string,
): { categoryId: string; categoryTitleZh: string } {
  for (const def of categoryDefsFor(groupId)) {
    if (def.sceneIds.includes(sceneId)) {
      return { categoryId: def.id, categoryTitleZh: def.titleZh };
    }
  }
  return { categoryId: "other", categoryTitleZh: "其他" };
}
