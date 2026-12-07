import fs from "node:fs";
import { JOURNEY_INVENTORY_IDS } from "../src/lib/journey-outlines.ts";

// Can't import TS easily — parse ids from regenerated scene-packs instead
const packs = fs.readFileSync("src/lib/scene-packs.ts", "utf8");
const ids = [...packs.matchAll(/"([^"]+)": /g)].map((m) => m[1]);
for (const id of ids) {
  const j = JSON.parse(fs.readFileSync(`src/content/scenes/${id}.json`, "utf8"));
  if (j.vocab.length < 16) console.log(id, j.vocab.length);
}
