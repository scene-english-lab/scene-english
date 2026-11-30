import { describe, expect, it } from "vitest";
import { loadScene } from "@/lib/content";
import { emptyProgress } from "@/lib/progress";
import { createCard } from "@/lib/srs";
import { buildSessionPlan } from "@/lib/session";

describe("session plan", () => {
  it("full plan includes roleplay when time allows and due cards exist", () => {
    const scene = loadScene("restaurant");
    const progress = emptyProgress();
    const card = createCard({
      id: "x",
      sceneId: "restaurant",
      phrase: "menu",
      glossZh: "菜单",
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
      "roleplay",
      "summary",
    ]);
  });

  it("short plan drops roleplay", () => {
    const scene = loadScene("restaurant");
    const progress = emptyProgress();
    const plan = buildSessionPlan(scene, progress, { remainingMinutes: 30 });
    expect(plan.map((s) => s.kind)).not.toContain("roleplay");
    expect(plan.map((s) => s.kind)).toContain("listen");
    expect(plan.map((s) => s.kind)).toContain("newVocab");
  });
});
