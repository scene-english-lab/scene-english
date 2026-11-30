import { describe, expect, it } from "vitest";
import {
  listSceneGroups,
  listScenes,
  loadScene,
  recommendSceneId,
} from "@/lib/content";
import { emptyProgress } from "@/lib/progress";

describe("content", () => {
  it("loads restaurant with enough vocab", () => {
    const scene = loadScene("restaurant");
    expect(scene.id).toBe("restaurant");
    expect(scene.vocab.length).toBeGreaterThanOrEqual(12);
    expect(scene.dialogue.length).toBeGreaterThanOrEqual(6);
  });

  it("lists restaurant as playable in survival group", () => {
    const scenes = listScenes();
    const restaurant = scenes.find((s) => s.id === "restaurant");
    expect(restaurant?.playable).toBe(true);
    expect(restaurant?.groupId).toBe("survival");
    expect(restaurant?.groupTitleZh).toBe("通勤与生存");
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
  });

  it("recommendSceneId picks first incomplete in curriculum order", () => {
    expect(recommendSceneId(emptyProgress())).toBe(listScenes()[0]?.id);
  });

  it("recommendSceneId skips completed scenes", () => {
    const scenes = listScenes();
    const first = scenes[0];
    if (!first || scenes.length < 2) return;
    const progress = emptyProgress();
    progress.scenes[first.id] = {
      listeningPassL1: true,
      listeningPassL2: false,
      roleplayDone: true,
    };
    expect(recommendSceneId(progress)).toBe(scenes[1].id);
  });
});
