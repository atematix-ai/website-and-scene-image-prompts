// Builds a self-contained static preview of the site in ./preview:
//   preview/index.html             English home
//   preview/ar.html                Arabic home
//   preview/en-work-korsi.html     inner pages, one file per page and language
//   preview/en-how-websites.html   (en-… and ar-…), and en-lost.html, the 404
//   preview/next/...     scripts, styles and fonts (the artifact host reserves names
//                        that start with "_", so _next is renamed and the unused
//                        build manifests are left out)
//   preview/scenes/...   painted plates
// Every path is relative, so the folder works from any sub-path or host. Links
// between pages open the matching file (a full page load, so the sound
// restarts at the next click, and the tide is the browser's cross-document
// view transition).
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

// Every page that was built, as its file name in the preview.
const pages = [];
for (const locale of ["en", "ar"]) {
  pages.push([join(out, locale, "index.html"), locale === "en" ? "index.html" : "ar.html"]);
  for (const section of ["work", "how"]) {
    const dir = join(out, locale, section);
    for (const name of readdirSync(dir)) pages.push([join(dir, name, "index.html"), `${locale}-${section}-${name}.html`]);
  }
  pages.push([join(out, locale, "lost", "index.html"), `${locale}-lost.html`]);
}
const known = [...new Set(pages.map(([, f]) => f.replace(/^(en|ar)-/, "").replace(/\.html$/, "")))];

// In the preview, links to other routes are handled here, before the router:
// each opens its page's file (unknown addresses open the 404). The language
// switch on the home page keeps the scene on screen.
const routeShim = `<script>
(function () {
  var known = ${JSON.stringify(known)};
  function file(path) {
    var m = path.replace(/\\/$/, "").match(/^\\/(en|ar)(?:\\/(.*))?$/);
    if (!m) return null;
    var rest = (m[2] || "").replace(/\\//g, "-");
    if (!rest) return m[1] === "en" ? "index.html" : "ar.html";
    return m[1] + "-" + (known.indexOf(rest) >= 0 ? rest : "lost") + ".html";
  }
  function sceneNow() {
    var on = document.querySelector(".track[data-on]");
    if (on) return on.id;
    var els = document.elementsFromPoint(innerWidth / 2, innerHeight / 2);
    for (var i = 0; i < els.length; i++) {
      var t = els[i].closest(".track");
      if (t) return t.id;
    }
    return "";
  }
  window.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href^='/']");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    var raw = a.getAttribute("href"), at = raw.indexOf("#");
    var path = at < 0 ? raw : raw.slice(0, at), hash = at < 0 ? "" : raw.slice(at);
    if (a.hasAttribute("hreflang") && document.querySelector(".track[data-scene=hero]")) {
      var s = sceneNow();
      if (s) hash = "#" + s;
    }
    var f = file(path);
    if (f) location.href = f + hash;
  }, true);
})();
</script>`;

const search = `<meta name="claude:search" content="A dark, cinematic preview of a studio website for websites and mobile apps, painted as one night-sea world from midnight to dawn. Scroll and the camera moves through seven pinned full-screen scenes, passing through light, water, fog and darkness between them; touch the sea to send ripples through the reflection, press and hold the Ring to spread its glass panes, lower the tide over a drowned city where a wave carries you between districts, drag a lighthouse lens through app screens, climb five canal locks, and pull a brass lever before writing in a ship's logbook. Case studies for six concept projects, the five-lock process in detail, a 404 lost in fog, synthesised ambient sound, and every page in English and Arabic.">`;

for (const [src, file] of pages) {
  let html = readFileSync(src, "utf8");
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
