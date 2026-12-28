// Builds the static site for GitHub Pages (or any static host) into ./out,
// with real addresses: /en/, /ar/work/korsi/ and so on.
//
//   NAWWA_BASE_PATH=/website-and-scene-image-prompts \
//   NAWWA_SITE_URL=https://example.github.io/website-and-scene-image-prompts \
//   node scripts/export-pages.mjs
//
// NAWWA_BASE_PATH is the folder the site is served from (empty on its own
// domain); NAWWA_SITE_URL is its full address, for share cards. The workflow
// in .github/workflows/pages.yml sets both from the repository's Pages
// settings. Besides the pages, it writes:
//   out/index.html   sends the visitor to /ar/ or /en/ by their browser's
//                    language (the server build's proxy does this otherwise)
//   out/404.html     the boat in thick fog, for any unknown address
//   out/.nojekyll    so a branch-based Pages build keeps the _next folder

import { execSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const out = join(root, "out");
const proxy = join(root, "proxy.ts");
const parked = join(root, "proxy.ts.export-off");

// Static export cannot run the proxy (language detection); park it during the build.
if (existsSync(proxy)) renameSync(proxy, parked);
try {
  rmSync(out, { recursive: true, force: true });
  execSync("npx next build", { stdio: "inherit", env: { ...process.env, NAWWA_EXPORT: "1" } });
} finally {
  if (existsSync(parked)) renameSync(parked, proxy);
}

// The root: the English home page's title, description and share card, then
// straight on to the visitor's language. Without scripts, English.
const en = readFileSync(join(out, "en", "index.html"), "utf8");
const head = [
  ...(en.match(/<title>[^<]*<\/title>/) ?? []),
  ...(en.match(/<meta (?:name="(?:description|robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g) ?? []),
].join("");
writeFileSync(
  join(out, "index.html"),
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${head}` +
    `<meta http-equiv="refresh" content="0; url=en/"><style>html{background:#02030a;color-scheme:dark}</style>` +
    `<script>(function(){var l=(navigator.languages&&navigator.languages[0])||navigator.language||"";location.replace((/^ar\\b/i.test(l)?"ar/":"en/")+location.hash)})()</script>` +
    `</head><body></body></html>\n`,
);

copyFileSync(join(out, "en", "lost", "index.html"), join(out, "404.html"));
writeFileSync(join(out, ".nojekyll"), "");
console.log(`Pages site written to ${out}`);
