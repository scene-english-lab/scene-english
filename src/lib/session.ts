import type { Progress, ScenePack, SessionStage } from "@/lib/types";
import { getDueCards } from "@/lib/srs";

const FULL: SessionStage[] = [
  { kind: "srs", titleZh: "复习卡片" },
  { kind: "newVocab", titleZh: "本场新词" },
  { kind: "listen", titleZh: "听旅程" },
  { kind: "shadow", titleZh: "跟读" },
  { kind: "summary", titleZh: "收工小结" },
];

export function buildSessionPlan(
  _scene: ScenePack,
  progress: Progress,
  options?: { remainingMinutes?: number; now?: number },
): SessionStage[] {
  const now = options?.now ?? Date.now();
  const dueCount = getDueCards(progress.cards, now, {
    sceneId: _scene.id,
  }).length;

  let stages = FULL.map((s) => ({ ...s }));

  if (dueCount === 0) {
    stages = stages.filter((s) => s.kind !== "srs");
  }

  return stages;
}
