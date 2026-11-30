import { describe, expect, it } from "vitest";
import { listScenes, loadScene } from "@/lib/content";

describe("content", () => {
  it("loads restaurant with enough vocab", () => {
    const scene = loadScene("restaurant");
    expect(scene.id).toBe("restaurant");
    expect(scene.vocab.length).toBeGreaterThanOrEqual(12);
    expect(scene.dialogue.length).toBeGreaterThanOrEqual(6);
  });

  it("lists wave A with restaurant playable", () => {
    const scenes = listScenes();
    const restaurant = scenes.find((s) => s.id === "restaurant");
    expect(restaurant?.playable).toBe(true);
  });
});
