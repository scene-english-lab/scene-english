import breakfast from "@/content/scenes/breakfast.json";
import commute from "@/content/scenes/commute.json";
import directions from "@/content/scenes/directions.json";
import eveningHome from "@/content/scenes/evening-home.json";
import hotel from "@/content/scenes/hotel.json";
import lunchChat from "@/content/scenes/lunch-chat.json";
import meetingNotes from "@/content/scenes/meeting-notes.json";
import meetingRun from "@/content/scenes/meeting-run.json";
import meetingSchedule from "@/content/scenes/meeting-schedule.json";
import morningRoutine from "@/content/scenes/morning-routine.json";
import restaurant from "@/content/scenes/restaurant.json";
import shopping from "@/content/scenes/shopping.json";
import subway from "@/content/scenes/subway.json";
import type { Progress, SceneGroupId, SceneMeta, ScenePack } from "@/lib/types";
import { getSceneProgress } from "@/lib/progress";

const GROUP_TITLE: Record<SceneGroupId, string> = {
  morning: "早晨",
  survival: "通勤与生存",
  work: "工作",
  evening: "傍晚",
};

const GROUP_ORDER: SceneGroupId[] = ["morning", "survival", "work", "evening"];

export const DAY_ARC_INVENTORY = [
  "morning-routine",
  "breakfast",
  "commute",
  "restaurant",
  "subway",
  "shopping",
  "directions",
  "hotel",
  "meeting-schedule",
  "meeting-run",
  "meeting-notes",
  "lunch-chat",
  "evening-home",
] as const;

const packs: Record<string, ScenePack> = {
  "morning-routine": morningRoutine as ScenePack,
  breakfast: breakfast as ScenePack,
  commute: commute as ScenePack,
  restaurant: restaurant as ScenePack,
  subway: subway as ScenePack,
  shopping: shopping as ScenePack,
  directions: directions as ScenePack,
  hotel: hotel as ScenePack,
  "meeting-schedule": meetingSchedule as ScenePack,
  "meeting-run": meetingRun as ScenePack,
  "meeting-notes": meetingNotes as ScenePack,
  "lunch-chat": lunchChat as ScenePack,
  "evening-home": eveningHome as ScenePack,
};

function meta(
  id: string,
  titleZh: string,
  wave: SceneMeta["wave"],
  groupId: SceneGroupId,
): SceneMeta {
  return {
    id,
    titleZh,
    wave,
    playable: true,
    groupId,
    groupTitleZh: GROUP_TITLE[groupId],
  };
}

const curriculum: SceneMeta[] = [
  meta("morning-routine", "起床穿衣", "A", "morning"),
  meta("breakfast", "吃早饭", "A", "morning"),
  meta("commute", "通勤上班", "A", "survival"),
  meta("restaurant", "餐厅点餐", "A", "survival"),
  meta("subway", "地铁通勤", "A", "survival"),
  meta("shopping", "商场购物", "A", "survival"),
  meta("directions", "问路求助", "A", "survival"),
  meta("hotel", "酒店入住", "A", "survival"),
  meta("meeting-schedule", "订会议与邀请", "B", "work"),
  meta("meeting-run", "开会发言", "B", "work"),
  meta("meeting-notes", "会议纪要跟进", "B", "work"),
  meta("lunch-chat", "午饭闲聊", "B", "work"),
  meta("evening-home", "下班回家", "B", "evening"),
];

export function loadScene(id: string): ScenePack {
  const pack = packs[id];
  if (!pack) {
    throw new Error(`Unknown scene: ${id}`);
  }
  return pack;
}

export function listScenes(): SceneMeta[] {
  return curriculum.map((s) => ({ ...s }));
}

export function listSceneGroups(): {
  groupId: SceneGroupId;
  groupTitleZh: string;
  scenes: SceneMeta[];
}[] {
  const scenes = listScenes();
  return GROUP_ORDER.map((groupId) => ({
    groupId,
    groupTitleZh: GROUP_TITLE[groupId],
    scenes: scenes.filter((s) => s.groupId === groupId),
  }));
}

export function recommendSceneId(progress: Progress): string {
  const scenes = listScenes();
  for (const scene of scenes) {
    const sp = getSceneProgress(progress, scene.id);
    if (!sp.listeningPassL1 || !sp.roleplayDone) {
      return scene.id;
    }
  }
  return scenes[0]?.id ?? "morning-routine";
}

export function tryLoadScene(id: string): ScenePack | null {
  return packs[id] ?? null;
}
