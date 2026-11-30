import { describe, expect, it } from "vitest";
import { emptyProgress } from "@/lib/progress";
import {
  BANK_INVENTORY,
  enrollBankItems,
  wordBankThicknessFloor,
} from "@/lib/word-banks";

describe("word-banks", () => {
  it("lists 30 bank ids in inventory", () => {
    expect(BANK_INVENTORY).toHaveLength(30);
  });

  it("thickness floors match bands", () => {
    expect(wordBankThicknessFloor("fruits")).toBe(50);
    expect(wordBankThicknessFloor("staples")).toBe(40);
    expect(wordBankThicknessFloor("colors")).toBe(30);
  });

  it("enrollBankItems adds once and skips existing", () => {
    const bank = {
      id: "fruits",
      titleZh: "水果",
      sectionId: "food" as const,
      items: [
        {
          id: "bank-fruits-apple",
          phrase: "apple",
          glossZh: "苹果",
          example: "I'd like an apple.",
        },
        {
          id: "bank-fruits-pear",
          phrase: "pear",
          glossZh: "梨",
          example: "This pear is sweet.",
        },
      ],
    };
    const first = enrollBankItems(emptyProgress(), bank);
    expect(first.added).toBe(2);
    expect(first.progress.cards["bank-fruits-apple"]?.sceneId).toBe(
      "bank:fruits",
    );
    const second = enrollBankItems(first.progress, bank);
    expect(second.added).toBe(0);
  });
});
