// Write content/scenes.ts from scripts/paint/meta.json.
// render.mjs records where things sit in each painted plate (as fractions of the
// plate); the site reads them from content/scenes.ts to place its hotspots.
// usage: node scripts/paint/write-scenes.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const meta = JSON.parse(readFileSync(join(here, "meta.json"), "utf8"));

const WIDTH = 80;
const round = (n) => Math.round(n * 1e4) / 1e4;

const inline = (v) => {
  if (typeof v === "number") return String(round(v));
  if (Array.isArray(v)) return `[${v.map(inline).join(", ")}]`;
  return `{ ${Object.entries(v).map(([k, x]) => `${k}: ${inline(x)}`).join(", ")} }`;
};

// Print a value inline if the whole line fits, otherwise one entry per line.
const print = (v, indent, prefix, suffix) => {
  const pad = "  ".repeat(indent);
  const one = `${pad}${prefix}${inline(v)}${suffix}`;
  // Like Prettier, a list of points or boxes always gets one per line.
  const nested = Array.isArray(v) && v.length > 1 && v.some((x) => typeof x !== "number");
  if (typeof v === "number" || (one.length <= WIDTH && !nested)) return [one];
  const [open, close] = Array.isArray(v) ? ["[", "]"] : ["{", "}"];
  const entries = Array.isArray(v) ? v.map((x) => ["", x]) : Object.entries(v).map(([k, x]) => [`${k}: `, x]);
  return [
    `${pad}${prefix}${open}`,
    ...entries.flatMap(([k, x]) => print(x, indent + 1, k, ",")),
    `${pad}${close}${suffix}`,
  ];
};

const header = `// Hotspots in the painted plates, as fractions of the plate (x of width,
// y of height). Desktop plates are 16:9, mobile plates (-m) are 9:16.
// Generated from scripts/paint/meta.json. If a plate is replaced by a final
// render, move these points to match the new image.
`;
const body = print(meta, 0, "export const plates = ", " as const;").join("\n");
writeFileSync(join(root, "content/scenes.ts"), header + body + "\n");
console.log("content/scenes.ts written");
