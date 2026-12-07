import type {
  DialogueTurn,
  Progress,
  SceneGroupId,
  SceneMeta,
  ScenePack,
} from "@/lib/types";
import { getSceneProgress } from "@/lib/progress";
import { flattenSteps } from "@/lib/journey";
import {
  JOURNEY_INVENTORY_IDS,
  JOURNEY_STEP_TITLES,
  LIFE_SCENE_IDS,
  SCENE_TITLE_ZH,
  WORK_SCENE_IDS,
} from "@/lib/journey-outlines";
import { SCENE_PACKS } from "@/lib/scene-packs";

const GROUP_TITLE: Record<SceneGroupId, string> = {
  life: "生活 & 出差",
  work: "外企商务",
};

const GROUP_ORDER: SceneGroupId[] = ["life", "work"];

export const JOURNEY_INVENTORY = JOURNEY_INVENTORY_IDS;

/** @deprecated Use JOURNEY_INVENTORY */
export const DAY_ARC_INVENTORY = JOURNEY_INVENTORY;

export { JOURNEY_STEP_TITLES };

/** @deprecated Use JOURNEY_STEP_TITLES.subway */
export const SUBWAY_STEP_TITLES_ZH = JOURNEY_STEP_TITLES.subway;

const packs = SCENE_PACKS;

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
  ...LIFE_SCENE_IDS.map((id) => meta(id, SCENE_TITLE_ZH[id], "A", "life")),
  ...WORK_SCENE_IDS.map((id) => meta(id, SCENE_TITLE_ZH[id], "B", "work")),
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
    if (!sp.listeningPassL1) {
      return scene.id;
    }
  }
  return scenes[0]?.id ?? "airport";
}

export function tryLoadScene(id: string): ScenePack | null {
  return packs[id] ?? null;
}

export function sceneDialogue(scene: ScenePack): DialogueTurn[] {
  return flattenSteps(scene.steps);
}
