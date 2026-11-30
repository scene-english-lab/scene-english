import restaurant from "@/content/scenes/restaurant.json";
import type { SceneMeta, ScenePack } from "@/lib/types";

const packs: Record<string, ScenePack> = {
  restaurant: restaurant as ScenePack,
};

const waveAPlaceholders: SceneMeta[] = [
  { id: "restaurant", titleZh: "餐厅点餐", wave: "A", playable: true },
  { id: "subway", titleZh: "地铁通勤", wave: "A", playable: false },
  { id: "shopping", titleZh: "商场购物", wave: "A", playable: false },
  { id: "directions", titleZh: "问路求助", wave: "A", playable: false },
  { id: "hotel", titleZh: "酒店入住", wave: "A", playable: false },
];

export function loadScene(id: string): ScenePack {
  const pack = packs[id];
  if (!pack) {
    throw new Error(`Unknown scene: ${id}`);
  }
  return pack;
}

export function listScenes(): SceneMeta[] {
  return waveAPlaceholders;
}

export function tryLoadScene(id: string): ScenePack | null {
  return packs[id] ?? null;
}
