import { describe, expect, it } from "vitest";
import {
  emptyProgress,
  isRoleplayUnlocked,
  parseProgress,
  recordListeningPass,
} from "@/lib/progress";

describe("progress", () => {
  it("corrupt JSON becomes empty progress", () => {
    expect(parseProgress("{not-json")).toEqual(emptyProgress());
  });

  it("roleplay unlocks after listening pass", () => {
    let p = emptyProgress();
    expect(isRoleplayUnlocked(p, "restaurant")).toBe(false);
    p = recordListeningPass(p, "restaurant", 1);
    expect(isRoleplayUnlocked(p, "restaurant")).toBe(true);
  });
});
