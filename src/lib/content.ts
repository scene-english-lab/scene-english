import restaurant from "@/content/scenes/restaurant.json";
import type { Progress, SceneGroupId, SceneMeta, ScenePack } from "@/lib/types";
import { getSceneProgress } from "@/lib/progress";

const GROUP_TITLE: Record<SceneGroupId, string> = {
  morning: "早晨",
  survival: "通勤与生存",
  work: "工作",
  evening: "傍晚",
};

const GROUP_ORDER: SceneGroupId[] = ["morning", "survival", "work", "evening"];

const packs: Record<string, ScenePack> = {
  restaurant: restaurant as ScenePack,
};

/** Curriculum order — grow as packs are registered. */
const curriculum: SceneMeta[] = [
  {
    id: "restaurant",
    titleZh: "餐厅点餐",
    wave: "A",
    playable: true,
    groupId: "survival",
    groupTitleZh: GROUP_TITLE.survival,
  },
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
  return scenes[0]?.id ?? "restaurant";
}

export function tryLoadScene(id: string): ScenePack | null {
  return packs[id] ?? null;
}
