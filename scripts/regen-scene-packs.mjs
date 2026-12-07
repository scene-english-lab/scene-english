import fs from "node:fs";

const outlines = fs.readFileSync("src/lib/journey-outlines.ts", "utf8");

function extract(name) {
  const m = outlines.match(
    new RegExp(`export const ${name} = \\[([\\s\\S]*?)\\] as const`),
  );
  if (!m) throw new Error(`missing ${name}`);
  return [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
}

const life = extract("LIFE_SCENE_IDS");
const work = extract("WORK_SCENE_IDS");
const ids = [...life, ...work];

function importName(id) {
  if (id === "manager-1on1") return "manager1on1";
  return id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
}

const imports = ids
  .map(
    (id) =>
      `import ${importName(id)} from "@/content/scenes/${id}.json";`,
  )
  .join("\n");

const packs = ids
  .map((id) => `  "${id}": ${importName(id)} as ScenePack,`)
  .join("\n");

const out = `${imports}
import type { ScenePack } from "@/lib/types";

export const SCENE_PACKS: Record<string, ScenePack> = {
${packs}
};
`;

fs.writeFileSync("src/lib/scene-packs.ts", out);
console.log("wrote", ids.length, "packs");
