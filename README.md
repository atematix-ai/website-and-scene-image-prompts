# website-and-scene-image-prompts

The Nawwa Studio website: a cinematic scroll-world site for a studio that makes
websites and mobile apps, set in one night sea from midnight to first dawn.
English by default, with a full Arabic (right-to-left) version.

The brief lives in [`docs/website-prompt.md`](docs/website-prompt.md), and the
prompts for the final scene images in
[`docs/scene-image-prompts.md`](docs/scene-image-prompts.md).

## Status

Build steps 1 to 3 of the brief are done: tokens, fonts, header, menu and
buttons; every scene as a still full-screen composition on desktop and phone;
and the scroll film (pinned scenes, camera moves, transitions, living layers).
Not built yet:

- step 4, the interactions in their animated form: ripples, holding the Ring,
  lowering the tide, rotating the lens and the lever form.
- the inner pages (`/work/[project]`, `/how/websites`, `/how/apps`) and the 404
  page. The links to them already exist.
- sound (the toggle only saves the visitor's choice) and 3D.
- a server for the start-a-project form. It opens the visitor's email app or
  WhatsApp.

All company details are temporary placeholders, and every demo project is
labelled "Concept project". The site is set to `noindex`.

## Run it

```sh
npm install
npm run dev        # http://localhost:3000/en and /ar
npm run build      # production build, then: npm start
```

## Where things are

| Path | What it holds |
| --- | --- |
| `content/site.ts` | All copy in both languages, the company details and the projects |
| `content/scenes.ts` | Where the hotspots sit in each scene image (generated, see below) |
| `app/[locale]/` | The page and its layout, one route per language |
| `components/` | Header and menu, buttons, Noury's guide, preloader, scene counter |
| `components/scenes/` | One component per scene, plus their living layers (`Ambient.tsx`) |
| `components/motion/`, `lib/choreo.ts` | The scroll film: the director and each scene's camera move |
| `app/globals.css` | Tokens, type scale and all styles |
| `i18n/`, `proxy.ts` | Language routing (next-intl) |
| `public/scenes/` | Scene images: `name.webp` is 16:9, `name-m.webp` is 9:16 |
| `scripts/paint/` | The code that painted the stand-in scene images |
| `scripts/export-preview.mjs` | Builds a static copy of the home page into `preview/` |

## Scene images

Every image in `public/scenes/` is a stand-in painted in code. Replace each with
a final render at the same name, in both shapes (`name.webp` 16:9 and
`name-m.webp` 9:16): `hero-sky`, `hero-ring`, `hero-boat`, `hero-fog`,
`passage`, `web-surface`, `web-city-1`, `web-city-2`, `web-city-3`,
`app-lensroom`, `process-locks`, `contact-desk` and `footer-dawn`. The Gull is
drawn in code and needs no image.

Some page elements sit on points in the images: the screen inside the lens, the
five locks, the lever dial and logbook pages, and the wake line at dawn. Those
points are in `content/scenes.ts`. When an image is replaced, move its points
to match the new picture.

To repaint the stand-ins (needs Playwright's Chromium):

```sh
node scripts/paint/render.mjs [hero passage websites apps process desk dawn]
node scripts/paint/write-scenes.mjs   # rewrite content/scenes.ts from scripts/paint/meta.json
```

## Motion

With motion allowed and a screen at least 540px tall, the page plays as a film:
each scene is a stretch of scroll (`len` on its `<Track>`, in screens) with its
frame pinned while the camera moves, and the camera passes through light,
water, fog, haze or darkness between scenes. `components/motion/Director.tsx`
runs it (GSAP ScrollTrigger and Lenis); `lib/choreo.ts` holds each scene's
camera move. Fog, rain, dust, beams and lamp light are in
`components/scenes/Ambient.tsx`. The "Pause motion" control next to the scene
counter stops them and is remembered.

With reduced motion, a short screen or no JavaScript, the page is the still
stack of scenes, with no pinning, no parallax and the text shown at once.
