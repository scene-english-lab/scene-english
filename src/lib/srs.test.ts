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

  it("filters due cards by sceneId when provided", () => {
    const now = 1_700_000_000_000;
    const menu = createCard({
      id: "menu",
      sceneId: "restaurant",
      phrase: "menu",
      glossZh: "菜单",
      now,
    });
    const ticket = createCard({
      id: "ticket",
      sceneId: "subway",
      phrase: "ticket",
      glossZh: "车票",
      now,
    });
    const due = getDueCards({ menu, ticket }, now, { sceneId: "subway" });
    expect(due.map((c) => c.id)).toEqual(["ticket"]);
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
