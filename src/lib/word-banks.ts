import animals from "@/content/word-banks/animals.json";
import appliances from "@/content/word-banks/appliances.json";
import bedroom from "@/content/word-banks/bedroom.json";
import bodyParts from "@/content/word-banks/body-parts.json";
import books from "@/content/word-banks/books.json";
import cleaning from "@/content/word-banks/cleaning.json";
import clothes from "@/content/word-banks/clothes.json";
import colors from "@/content/word-banks/colors.json";
import cosmetics from "@/content/word-banks/cosmetics.json";
import drinks from "@/content/word-banks/drinks.json";
import fruits from "@/content/word-banks/fruits.json";
import furniture from "@/content/word-banks/furniture.json";
import hobbies from "@/content/word-banks/hobbies.json";
import kitchenBath from "@/content/word-banks/kitchen-bath.json";
import meatSeafood from "@/content/word-banks/meat-seafood.json";
import medicine from "@/content/word-banks/medicine.json";
import officeElectronics from "@/content/word-banks/office-electronics.json";
import places from "@/content/word-banks/places.json";
import plants from "@/content/word-banks/plants.json";
import seasonings from "@/content/word-banks/seasonings.json";
import shapes from "@/content/word-banks/shapes.json";
import shoesAccessories from "@/content/word-banks/shoes-accessories.json";
import snacks from "@/content/word-banks/snacks.json";
import sports from "@/content/word-banks/sports.json";
import staples from "@/content/word-banks/staples.json";
import stationery from "@/content/word-banks/stationery.json";
import timeWords from "@/content/word-banks/time-words.json";
import transport from "@/content/word-banks/transport.json";
import vegetables from "@/content/word-banks/vegetables.json";
import weather from "@/content/word-banks/weather.json";
import type {
  Progress,
  VocabItem,
  WordBank,
  WordBankMeta,
  WordBankSectionId,
} from "@/lib/types";
import { createCard } from "@/lib/srs";
import { upsertCards } from "@/lib/progress";

export const BANK_INVENTORY = [
  "fruits",
  "vegetables",
  "staples",
  "meat-seafood",
  "snacks",
  "drinks",
  "seasonings",
  "furniture",
  "kitchen-bath",
  "cleaning",
  "appliances",
  "bedroom",
  "clothes",
  "shoes-accessories",
  "cosmetics",
  "body-parts",
  "medicine",
  "transport",
  "plants",
  "weather",
  "animals",
  "stationery",
  "office-electronics",
  "books",
  "places",
  "sports",
  "hobbies",
  "colors",
  "shapes",
  "time-words",
] as const;

export type BankId = (typeof BANK_INVENTORY)[number];

const SECTION_TITLE: Record<WordBankSectionId, string> = {
  food: "饮食",
  home: "居家",
  wear: "穿戴美妆",
  health: "人体健康",
  transit: "出行交通",
  nature: "户外自然",
  study: "学习办公",
  city: "城市场所",
  play: "运动休闲",
  basics: "基础属性词",
};

const SECTION_ORDER: WordBankSectionId[] = [
  "food",
  "home",
  "wear",
  "health",
  "transit",
  "nature",
  "study",
  "city",
  "play",
  "basics",
];

const BANK_META: {
  id: BankId;
  titleZh: string;
  sectionId: WordBankSectionId;
}[] = [
  { id: "fruits", titleZh: "水果", sectionId: "food" },
  { id: "vegetables", titleZh: "蔬菜", sectionId: "food" },
  { id: "staples", titleZh: "主食与谷物", sectionId: "food" },
  { id: "meat-seafood", titleZh: "肉蛋水产", sectionId: "food" },
  { id: "snacks", titleZh: "零食甜品", sectionId: "food" },
  { id: "drinks", titleZh: "饮品", sectionId: "food" },
  { id: "seasonings", titleZh: "调味品", sectionId: "food" },
  { id: "furniture", titleZh: "家具", sectionId: "home" },
  { id: "kitchen-bath", titleZh: "厨卫用品", sectionId: "home" },
  { id: "cleaning", titleZh: "清洁用品", sectionId: "home" },
  { id: "appliances", titleZh: "家电", sectionId: "home" },
  { id: "bedroom", titleZh: "卧室小物", sectionId: "home" },
  { id: "clothes", titleZh: "衣物", sectionId: "wear" },
  { id: "shoes-accessories", titleZh: "鞋帽配饰", sectionId: "wear" },
  { id: "cosmetics", titleZh: "美妆护肤", sectionId: "wear" },
  { id: "body-parts", titleZh: "身体部位", sectionId: "health" },
  { id: "medicine", titleZh: "药品医疗", sectionId: "health" },
  { id: "transport", titleZh: "出行交通", sectionId: "transit" },
  { id: "plants", titleZh: "花草植物", sectionId: "nature" },
  { id: "weather", titleZh: "天气天象", sectionId: "nature" },
  { id: "animals", titleZh: "动物", sectionId: "nature" },
  { id: "stationery", titleZh: "文具", sectionId: "study" },
  { id: "office-electronics", titleZh: "办公电子设备", sectionId: "study" },
  { id: "books", titleZh: "书本资料", sectionId: "study" },
  { id: "places", titleZh: "城市场所", sectionId: "city" },
  { id: "sports", titleZh: "运动器材", sectionId: "play" },
  { id: "hobbies", titleZh: "爱好娱乐", sectionId: "play" },
  { id: "colors", titleZh: "颜色", sectionId: "basics" },
  { id: "shapes", titleZh: "形状", sectionId: "basics" },
  { id: "time-words", titleZh: "时间", sectionId: "basics" },
];

const RICH = new Set<string>([
  "fruits",
  "vegetables",
  "meat-seafood",
  "snacks",
  "drinks",
  "clothes",
  "animals",
  "kitchen-bath",
  "stationery",
  "places",
  "sports",
  "hobbies",
]);

const COMPACT = new Set<string>(["colors", "shapes", "weather", "time-words"]);

const packs: Record<string, WordBank> = {
  fruits: fruits as WordBank,
  vegetables: vegetables as WordBank,
  staples: staples as WordBank,
  "meat-seafood": meatSeafood as WordBank,
  snacks: snacks as WordBank,
  drinks: drinks as WordBank,
  seasonings: seasonings as WordBank,
  furniture: furniture as WordBank,
  "kitchen-bath": kitchenBath as WordBank,
  cleaning: cleaning as WordBank,
  appliances: appliances as WordBank,
  bedroom: bedroom as WordBank,
  clothes: clothes as WordBank,
  "shoes-accessories": shoesAccessories as WordBank,
  cosmetics: cosmetics as WordBank,
  "body-parts": bodyParts as WordBank,
  medicine: medicine as WordBank,
  transport: transport as WordBank,
  plants: plants as WordBank,
  weather: weather as WordBank,
  animals: animals as WordBank,
  stationery: stationery as WordBank,
  "office-electronics": officeElectronics as WordBank,
  books: books as WordBank,
  places: places as WordBank,
  sports: sports as WordBank,
  hobbies: hobbies as WordBank,
  colors: colors as WordBank,
  shapes: shapes as WordBank,
  "time-words": timeWords as WordBank,
};

export function wordBankThicknessFloor(bankId: string): number {
  if (RICH.has(bankId)) return 50;
  if (COMPACT.has(bankId)) return 30;
  return 40;
}

export function listWordBanks(): WordBankMeta[] {
  return BANK_META.map((m) => ({
    id: m.id,
    titleZh: m.titleZh,
    sectionId: m.sectionId,
    sectionTitleZh: SECTION_TITLE[m.sectionId],
    itemCount: packs[m.id]?.items.length ?? 0,
  }));
}

export function listWordBankSections(): {
  sectionId: WordBankSectionId;
  sectionTitleZh: string;
  banks: WordBankMeta[];
}[] {
  const banks = listWordBanks();
  return SECTION_ORDER.map((sectionId) => ({
    sectionId,
    sectionTitleZh: SECTION_TITLE[sectionId],
    banks: banks.filter((b) => b.sectionId === sectionId),
  }));
}

export function loadWordBank(id: string): WordBank {
  const bank = packs[id];
  if (!bank) throw new Error(`Unknown word bank: ${id}`);
  return bank;
}

export function tryLoadWordBank(id: string): WordBank | null {
  return packs[id] ?? null;
}

export function enrollBankItems(
  progress: Progress,
  bank: WordBank,
): { progress: Progress; added: number } {
  const cards = [];
  for (const item of bank.items) {
    if (progress.cards[item.id]) continue;
    cards.push(
      createCard({
        id: item.id,
        sceneId: `bank:${bank.id}`,
        phrase: item.phrase,
        glossZh: item.glossZh,
      }),
    );
  }
  if (cards.length === 0) return { progress, added: 0 };
  return { progress: upsertCards(progress, cards), added: cards.length };
}

/** Test/helper: build a VocabItem with bank-prefixed id. */
export function bankItem(
  bankId: string,
  slug: string,
  phrase: string,
  glossZh: string,
  example: string,
): VocabItem {
  return {
    id: `bank-${bankId}-${slug}`,
    phrase,
    glossZh,
    example,
  };
}
