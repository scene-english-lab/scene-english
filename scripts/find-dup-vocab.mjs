import fs from "node:fs";

const packs = fs.readFileSync("src/lib/scene-packs.ts", "utf8");
const ids = [...packs.matchAll(/"([^"]+)": /g)].map((m) => m[1]);
const seen = new Map();
for (const id of ids) {
  const j = JSON.parse(fs.readFileSync(`src/content/scenes/${id}.json`, "utf8"));
  for (const v of j.vocab) {
    if (seen.has(v.id)) {
      console.log("dup", v.id, "in", seen.get(v.id), "and", id);
    } else {
      seen.set(v.id, id);
    }
  }
}
