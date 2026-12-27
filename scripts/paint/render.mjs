// Paint procedural scene plates into /public/scenes.
// usage: node scripts/paint/render.mjs [scene ...] [--preview] [--only=desktop|mobile]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const args = process.argv.slice(2);
const preview = args.includes('--preview');
const only = (args.find((a) => a.startsWith('--only=')) || '').split('=')[1];
const outArg = (args.find((a) => a.startsWith('--out=')) || '').split('=')[1];
const all = ['hero', 'passage', 'websites', 'apps', 'process', 'desk', 'dawn'];
const names = args.filter((a) => !a.startsWith('--'));
const list = names.length ? names : all;
const sizes = preview
  ? { desktop: [1280, 720], mobile: [540, 960] }
  : { desktop: [2560, 1440], mobile: [1080, 1920] };
const outDir = outArg || (preview ? join(process.env.PREVIEW_DIR || '/tmp', 'plates') : join(root, 'public/scenes'));
mkdirSync(outDir, { recursive: true });
const metaPath = join(root, 'scripts/paint/meta.json');
const meta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')) : {};

const browser = await chromium.launch();
const page = await browser.newPage();
page.on('console', (m) => console.log('[page]', m.text()));
page.on('pageerror', (e) => console.error('[page error]', e.message));
await page.goto('file://' + join(here, 'index.html'));
for (const name of list) {
  for (const [mode, [W, H]] of Object.entries(sizes)) {
    if (only && only !== mode) continue;
    const t0 = Date.now();
    const fmt = preview ? 'image/png' : 'image/webp';
    const { out, meta: m } = await page.evaluate(([n, w, h, md, f]) => window.paint(n, w, h, md, f, 0.86), [name, W, H, mode, fmt]);
    for (const [k, url] of Object.entries(out)) {
      const ext = preview ? 'png' : 'webp';
      const file = join(outDir, `${k}${mode === 'mobile' ? '-m' : ''}.${ext}`);
      writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
      console.log(`${file}  ${(Buffer.byteLength(url) * 0.75 / 1024).toFixed(0)} KB`);
    }
    if (m && !preview) { meta[name] = meta[name] || {}; meta[name][mode] = m; }
    console.log(`  ${name}/${mode} painted in ${Date.now() - t0} ms`);
  }
}
if (!preview) writeFileSync(metaPath, JSON.stringify(meta, null, 2));
await browser.close();
