import type { Progress, ScenePack, SessionStage } from "@/lib/types";
import { getDueCards } from "@/lib/srs";

const FULL: SessionStage[] = [
  { kind: "srs", titleZh: "复习卡片" },
  { kind: "newVocab", titleZh: "本场新词" },
  { kind: "listen", titleZh: "听对话" },
  { kind: "shadow", titleZh: "跟读" },
  { kind: "roleplay", titleZh: "情景对话" },
  { kind: "summary", titleZh: "收工小结" },
];

export function buildSessionPlan(
  _scene: ScenePack,
  progress: Progress,
  options?: { remainingMinutes?: number; now?: number },
): SessionStage[] {
  const remaining = options?.remainingMinutes ?? 60;
  const now = options?.now ?? Date.now();
  const dueCount = getDueCards(progress.cards, now).length;

  let stages = FULL.map((s) => ({ ...s }));

  if (dueCount === 0) {
    stages = stages.filter((s) => s.kind !== "srs");
  }

  // Protect listening/vocab: cut roleplay first when short on time.
  if (remaining < 45) {
    stages = stages.filter((s) => s.kind !== "roleplay");
  }

  return stages;
}
