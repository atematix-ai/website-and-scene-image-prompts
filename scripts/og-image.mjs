// Draws the share cards (public/og/en.jpg, public/og/ar.jpg): the hero
// scene at 1200x630 with its headline and the wordmark, the rest of the
// interface hidden.
//
//   npm run build && npm start      (in one terminal)
//   node scripts/og-image.mjs       (in another; needs Playwright)
//
// Set BASE to use another address (default http://localhost:3000).
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const base = process.env.BASE ?? "http://localhost:3000";
const out = fileURLToPath(new URL("../public/og/", import.meta.url));

const browser = await chromium.launch();
for (const locale of ["en", "ar"]) {
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  // Skip the entry screen, and draw the film's frame even on a software GPU.
  await context.addInitScript(() => {
    localStorage.setItem("nawwa:visited", "1");
    localStorage.setItem("nawwa:gpu", "ok");
  });
  const page = await context.newPage();
  await page.goto(`${base}/${locale}`, { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: `.header-actions, .scene-counter, .motion-toggle, .gull-button, .skip-link,
      .copy-hero .button-row, .copy-hero .t-body { display: none !important; }
      .copy-hero h1 { font-size: 64px !important; }`,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}${locale}.jpg`, type: "jpeg", quality: 84 });
  await context.close();
  console.log(`public/og/${locale}.jpg`);
}
await browser.close();
