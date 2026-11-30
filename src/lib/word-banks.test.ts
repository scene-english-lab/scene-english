import { describe, expect, it } from "vitest";
import { DAY_ARC_INVENTORY, loadScene } from "@/lib/content";
import { emptyProgress } from "@/lib/progress";
import {
  BANK_INVENTORY,
  enrollBankItems,
  listWordBanks,
  loadWordBank,
  wordBankThicknessFloor,
} from "@/lib/word-banks";

describe("word-banks", () => {
  it("lists 30 bank ids in inventory matching registry", () => {
    expect(BANK_INVENTORY).toHaveLength(30);
    expect(listWordBanks().map((b) => b.id)).toEqual([...BANK_INVENTORY]);
  });

  it("thickness floors match bands", () => {
    expect(wordBankThicknessFloor("fruits")).toBe(50);
    expect(wordBankThicknessFloor("staples")).toBe(40);
    expect(wordBankThicknessFloor("colors")).toBe(30);
  });

  it("every bank meets thickness floor", () => {
    for (const id of BANK_INVENTORY) {
      const bank = loadWordBank(id);
      expect(bank.items.length, id).toBeGreaterThanOrEqual(
        wordBankThicknessFloor(id),
      );
    }
  });

  it("bank item ids are unique and disjoint from scene vocab", () => {
    const seen = new Set<string>();
    for (const id of BANK_INVENTORY) {
      for (const item of loadWordBank(id).items) {
        expect(seen.has(item.id), `duplicate ${item.id}`).toBe(false);
        seen.add(item.id);
      }
    }
    for (const sceneId of DAY_ARC_INVENTORY) {
      for (const v of loadScene(sceneId).vocab) {
        expect(seen.has(v.id), `collides with scene ${v.id}`).toBe(false);
      }
    }
  });

  it("enrollBankItems adds once and skips existing", () => {
    const bank = loadWordBank("fruits");
    const first = enrollBankItems(emptyProgress(), bank);
    expect(first.added).toBe(bank.items.length);
    expect(first.progress.cards[bank.items[0].id]?.sceneId).toBe("bank:fruits");
    const second = enrollBankItems(first.progress, bank);
    expect(second.added).toBe(0);
  });

  it("examples are not dominated by I'd-like template", () => {
    let likeCount = 0;
    let total = 0;
    for (const id of BANK_INVENTORY) {
      for (const item of loadWordBank(id).items) {
        total += 1;
        if (/^I'd like an?\s/i.test(item.example)) likeCount += 1;
      }
    }
    expect(likeCount / total).toBeLessThan(0.05);
  });
});
