// Builds a self-contained static preview of the home page in ./preview:
//   preview/index.html   English
//   preview/ar.html      Arabic
//   preview/next/...     scripts, styles and fonts (the artifact host reserves names
//                        that start with "_", so _next is renamed and the unused
//                        build manifests are left out)
//   preview/scenes/...   painted plates
// Every path is relative, so the folder works from any sub-path or host.
// Inner pages are not built yet; links to them are inert in the preview.
//
//   node scripts/export-preview.mjs

import { execSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const out = join(root, "out");
const dest = join(root, "preview");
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

rmSync(dest, { recursive: true, force: true });
cpSync(join(out, "_next"), join(dest, "next"), {
  recursive: true,
  filter: (src) => !/[\\/]_[^\\/]*\.js$/.test(src),
});
cpSync(join(root, "public", "scenes"), join(dest, "scenes"), { recursive: true });

// Make absolute asset paths relative to the document.
const relative = (s) =>
  s.replace(/(?<![\w.])\/_next\//g, "./next/").replace(/(?<![\w.])\/scenes\//g, "./scenes/");

// In the preview, links to other routes are handled here instead of by the router:
// the language switch opens the other file, links to pages not built yet do nothing.
const routeShim = `<script>
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("a[href^='/']");
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  e.stopPropagation();
  var href = a.getAttribute("href").replace(/\\/$/, "");
  if (href === "/ar") location.href = "ar.html";
  else if (href === "/en") location.href = "index.html";
  else if (href === "" ) window.scrollTo(0, 0);
}, true);
</script>`;

const search = `<meta name="claude:search" content="A dark, cinematic preview of a studio website for websites and mobile apps, painted as one night-sea world from midnight to dawn. Scroll and the camera moves through seven pinned full-screen scenes, passing through light, water, fog and darkness between them; touch the sea to send ripples through the reflection, press and hold the Ring to spread its glass panes, lower the tide over a drowned city where a wave carries you between districts, drag a lighthouse lens through app screens, climb five canal locks, and pull a brass lever before writing in a ship's logbook. English and Arabic.">`;

for (const [locale, file] of [
  ["en", "index.html"],
  ["ar", "ar.html"],
]) {
  let html = readFileSync(join(out, locale, "index.html"), "utf8");
  html = relative(html);
  html = html.replace(/(<title>[^<]*<\/title>)/, `$1${search}`);
  html = html.replace("</head>", `${routeShim}</head>`);
  writeFileSync(join(dest, file), html);
}

// Scripts and styles: rewrite chunk base paths and font URLs.
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
for (const p of walk(join(dest, "next"))) {
  if (p.endsWith(".css")) {
    const s = readFileSync(p, "utf8").replaceAll("url(/_next/static/media/", "url(../media/");
    writeFileSync(p, s);
  } else if (p.endsWith(".js")) {
    const s = readFileSync(p, "utf8");
    const r = relative(s);
    if (r !== s) writeFileSync(p, r);
  }
}

console.log(`Preview written to ${dest}`);
