import { describe, expect, it } from "vitest";
import { createCard, getDueCards, reviewCard } from "@/lib/srs";

describe("srs", () => {
  it("new card is due immediately", () => {
    const now = 1_700_000_000_000;
    const card = createCard({
      id: "a",
      sceneId: "restaurant",
      phrase: "menu",
      glossZh: "菜单",
      now,
    });
    expect(getDueCards({ a: card }, now)).toHaveLength(1);
  });

  it("again reschedules sooner than good", () => {
    const now = 1_700_000_000_000;
    const card = createCard({
      id: "a",
      sceneId: "restaurant",
      phrase: "menu",
      glossZh: "菜单",
      now,
    });
    const again = reviewCard(card, "again", now);
    const good = reviewCard(card, "good", now);
    expect(again.dueAt).toBeLessThan(good.dueAt);
  });
});
