import { describe, expect, it } from "vitest";
import { loadScene } from "@/lib/content";
import { emptyProgress } from "@/lib/progress";
import { createCard } from "@/lib/srs";
import { buildSessionPlan } from "@/lib/session";

describe("session plan", () => {
  it("full plan has srs through summary without roleplay when due cards exist", () => {
    const scene = loadScene("subway");
    const progress = emptyProgress();
    const card = createCard({
      id: "x",
      sceneId: "subway",
      phrase: "ticket",
      glossZh: "车票",
      now: 0,
    });
    progress.cards.x = card;
    const plan = buildSessionPlan(scene, progress, {
      remainingMinutes: 60,
      now: 0,
    });
    expect(plan.map((s) => s.kind)).toEqual([
      "srs",
      "newVocab",
      "listen",
      "shadow",
      "summary",
    ]);
    expect(plan.map((s) => s.kind)).not.toContain("roleplay");
  });

  it("omits srs when no due cards and never includes roleplay", () => {
    const scene = loadScene("subway");
    const progress = emptyProgress();
    const plan = buildSessionPlan(scene, progress, { remainingMinutes: 60 });
    expect(plan.map((s) => s.kind)).toEqual([
      "newVocab",
      "listen",
      "shadow",
      "summary",
    ]);
    expect(plan.map((s) => s.kind)).not.toContain("roleplay");
    expect(plan.map((s) => s.kind)).toContain("listen");
    expect(plan.map((s) => s.kind)).toContain("newVocab");
  });
});
