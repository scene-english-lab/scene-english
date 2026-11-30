import { describe, expect, it } from "vitest";
import {
  DAY_ARC_INVENTORY,
  listSceneGroups,
  listScenes,
  loadScene,
  recommendSceneId,
} from "@/lib/content";
import { emptyProgress } from "@/lib/progress";

describe("content", () => {
  it("lists exactly the day-arc inventory all playable", () => {
    const scenes = listScenes();
    expect(scenes.map((s) => s.id)).toEqual([...DAY_ARC_INVENTORY]);
    expect(scenes.every((s) => s.playable)).toBe(true);
  });

  it("listSceneGroups returns four groups in order", () => {
    const groups = listSceneGroups();
    expect(groups.map((g) => g.groupId)).toEqual([
      "morning",
      "survival",
      "work",
      "evening",
    ]);
    expect(groups.map((g) => g.groupTitleZh)).toEqual([
      "早晨",
      "通勤与生存",
      "工作",
      "傍晚",
    ]);
    expect(groups.find((g) => g.groupId === "morning")?.scenes).toHaveLength(2);
    expect(groups.find((g) => g.groupId === "survival")?.scenes).toHaveLength(6);
    expect(groups.find((g) => g.groupId === "work")?.scenes).toHaveLength(4);
    expect(groups.find((g) => g.groupId === "evening")?.scenes).toHaveLength(1);
  });

  it("recommendSceneId starts at morning-routine", () => {
    expect(recommendSceneId(emptyProgress())).toBe("morning-routine");
  });

  it("recommendSceneId skips completed scenes", () => {
    const progress = emptyProgress();
    progress.scenes["morning-routine"] = {
      listeningPassL1: true,
      listeningPassL2: false,
      roleplayDone: true,
    };
    expect(recommendSceneId(progress)).toBe("breakfast");
  });

  it("every pack meets thickness floors", () => {
    for (const id of DAY_ARC_INVENTORY) {
      const s = loadScene(id);
      expect(s.vocab.length, id).toBeGreaterThanOrEqual(24);
      expect(s.dialogue.length, id).toBeGreaterThanOrEqual(18);
      expect(s.listeningChecks.length, id).toBeGreaterThanOrEqual(5);
      expect(s.roleplay.hintPhrases.length, id).toBeGreaterThanOrEqual(5);
      expect(s.roleplay.successChecklist.length, id).toBeGreaterThanOrEqual(3);
    }
  });

  it("vocab ids are unique across packs", () => {
    const seen = new Set<string>();
    for (const id of DAY_ARC_INVENTORY) {
      for (const v of loadScene(id).vocab) {
        expect(seen.has(v.id), `duplicate ${v.id}`).toBe(false);
        seen.add(v.id);
      }
    }
  });

  it("listening answerIndex is not dominated by one choice", () => {
    for (const id of DAY_ARC_INVENTORY) {
      const checks = loadScene(id).listeningChecks;
      const counts = [0, 0, 0];
      for (const c of checks) {
        expect(c.answerIndex).toBeGreaterThanOrEqual(0);
        expect(c.answerIndex).toBeLessThan(c.options.length);
        counts[c.answerIndex] += 1;
      }
      const maxShare = Math.max(...counts) / checks.length;
      expect(maxShare, id).toBeLessThan(0.8);
    }
  });
});
