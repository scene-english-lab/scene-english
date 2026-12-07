import { describe, expect, it } from "vitest";
import {
  JOURNEY_INVENTORY,
  JOURNEY_STEP_TITLES,
  listSceneCategories,
  listSceneGroups,
  listScenes,
  loadScene,
  recommendSceneId,
} from "@/lib/content";
import { LIFE_SCENE_IDS, WORK_SCENE_IDS } from "@/lib/journey-outlines";
import { emptyProgress } from "@/lib/progress";

const SHORT_SCENES = new Set([
  "dinner-farewell",
  "ask-to-repeat",
  "parcel-pickup",
  "buy-umbrella",
  "glasses-pickup",
  "parking",
  "mall-restroom",
  "convenience-store",
  "cake-shop",
  "florist",
  "ask-restroom",
  "bar",
  "library-return",
  "crowded-elevator",
  "airport-overweight",
  "cake-pickup",
  "print-shop",
  "elevator-boss",
  "thank-colleague",
  "pantry-chat",
  "wait-to-speak",
  "network-glitch",
  "station-snack",
  "cafe-refill",
  "bus-ask-route",
  "food-delivery",
  "holiday-greeting",
  "welcome-newcomer",
  "meeting-record",
]);

describe("content", () => {
  it("lists exactly the journey inventory all playable", () => {
    const scenes = listScenes();
    expect(scenes.map((s) => s.id)).toEqual([...JOURNEY_INVENTORY]);
    expect(scenes.every((s) => s.playable)).toBe(true);
    expect(scenes).toHaveLength(JOURNEY_INVENTORY.length);
  });

  it("listSceneGroups returns life then work with expected counts", () => {
    const groups = listSceneGroups();
    expect(groups.map((g) => g.groupId)).toEqual(["life", "work"]);
    expect(groups.map((g) => g.groupTitleZh)).toEqual([
      "生活 & 出差",
      "外企商务",
    ]);
    expect(groups.find((g) => g.groupId === "life")?.scenes).toHaveLength(
      LIFE_SCENE_IDS.length,
    );
    expect(groups.find((g) => g.groupId === "work")?.scenes).toHaveLength(
      WORK_SCENE_IDS.length,
    );
  });

  it("recommendSceneId starts at airport", () => {
    expect(recommendSceneId(emptyProgress())).toBe("airport");
  });

  it("scene categories cover every group exactly once", () => {
    for (const group of listSceneGroups()) {
      const categories = listSceneCategories(group.groupId);
      const sceneIds = categories.flatMap((category) =>
        category.scenes.map((scene) => scene.id),
      );

      expect(categories.length, group.groupId).toBeGreaterThanOrEqual(4);
      expect(categories.every((category) => category.scenes.length > 0)).toBe(
        true,
      );
      expect(categories.map((category) => category.categoryId)).not.toContain(
        "other",
      );
      expect(new Set(sceneIds).size, group.groupId).toBe(sceneIds.length);
      expect(sceneIds.sort(), group.groupId).toEqual(
        group.scenes.map((scene) => scene.id).sort(),
      );
    }
  });

  it("recommendSceneId uses listening pass only", () => {
    const progress = emptyProgress();
    progress.scenes.airport = {
      listeningPassL1: true,
      listeningPassL2: false,
      roleplayDone: false,
    };
    expect(recommendSceneId(progress)).toBe("subway");
  });

  it("every pack matches journey step titles and floors", () => {
    for (const id of JOURNEY_INVENTORY) {
      const s = loadScene(id);
      const expected = JOURNEY_STEP_TITLES[id];
      expect(expected, id).toBeTruthy();
      expect(s.steps.map((step) => step.titleZh), id).toEqual([...expected]);
      expect(s.vocab.length, id).toBeGreaterThanOrEqual(
        SHORT_SCENES.has(id) ? 10 : 14,
      );
      expect(s.listeningChecks.length, id).toBeGreaterThanOrEqual(4);
      for (const step of s.steps) {
        expect(step.turns.length, `${id}/${step.id}`).toBeGreaterThanOrEqual(1);
        expect(step.turns.length, `${id}/${step.id}`).toBeLessThanOrEqual(4);
      }
    }
  });

  it("vocab ids are unique across packs", () => {
    const seen = new Set<string>();
    for (const id of JOURNEY_INVENTORY) {
      for (const v of loadScene(id).vocab) {
        expect(seen.has(v.id), `duplicate ${v.id}`).toBe(false);
        seen.add(v.id);
      }
    }
  });

  it("listening answerIndex is not dominated by one choice", () => {
    for (const id of JOURNEY_INVENTORY) {
      const checks = loadScene(id).listeningChecks;
      const counts = [0, 0, 0];
      for (const c of checks) {
        expect(c.answerIndex).toBeGreaterThanOrEqual(0);
        expect(c.answerIndex).toBeLessThan(c.options.length);
        if (c.answerIndex < 3) counts[c.answerIndex] += 1;
      }
      const maxShare = Math.max(...counts) / checks.length;
      expect(maxShare, id).toBeLessThan(0.85);
    }
  });
});
