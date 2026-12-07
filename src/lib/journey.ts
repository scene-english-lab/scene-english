import type { DialogueTurn, JourneyStep, ScenePack } from "@/lib/types";

export function flattenSteps(steps: JourneyStep[]): DialogueTurn[] {
  return steps.flatMap((step) => step.turns);
}

export function sceneTurns(scene: ScenePack): DialogueTurn[] {
  return flattenSteps(scene.steps);
}
