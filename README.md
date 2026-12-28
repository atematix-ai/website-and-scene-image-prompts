# website-and-scene-image-prompts

The Nawwa Studio website: a cinematic scroll-world site for a studio that makes
websites and mobile apps, set in one night sea from midnight to first dawn.
English by default, with a full Arabic (right-to-left) version.

The brief lives in [`docs/website-prompt.md`](docs/website-prompt.md), and the
prompts for the final scene images in
[`docs/scene-image-prompts.md`](docs/scene-image-prompts.md).

## Status

All six build steps of the brief are done: tokens, fonts, header, menu and
buttons; every scene as a still full-screen composition on desktop and phone;
the scroll film (pinned scenes, camera moves, transitions, living layers); the
interactions (ripples, holding the Ring, lowering the tide, turning the lens,
the lever and the logbook ink); sound, both languages on every page, and the
inner pages (six case studies, how we build websites and apps, the 404); and
the performance, accessibility and fallback pass (see below).
Not built yet:

- 3D, and recorded sound (the sound is synthesised in the browser, see below).
- a server for the start-a-project form. It opens the visitor's email app or
  WhatsApp.

All company details are temporary placeholders, and every demo project is
labelled "Concept project": the case studies have no results section, since
none of them are real. The site is set to `noindex`.

## Run it

```sh
npm install
npm run dev        # http://localhost:3000/en and /ar
npm run build      # production build, then: npm start
```

## Put it online (GitHub Pages)

`.github/workflows/pages.yml` builds the site as static files and deploys it
to GitHub Pages on every push to `main`. Turn Pages on once: the repository's
Settings > Pages > Build and deployment > Source: **GitHub Actions** (Pages on
a private repository needs a paid GitHub plan; otherwise make the repository
public). The site is then at `https://<owner>.github.io/<repository>/`; the
root sends visitors to `/ar/` or `/en/` by their browser's language.

To build the same files locally: `node scripts/export-pages.mjs` (set
`NAWWA_BASE_PATH` to the folder the site is served from, see the script).

## Where things are

| Path | What it holds |
| --- | --- |
| `content/site.ts` | All copy in both languages, the company details and the projects |
| `content/scenes.ts` | Where the hotspots sit in each scene image (generated, see below) |
| `app/[locale]/` | The home page and its layout, one route per language |
| `app/[locale]/work/`, `how/` | Case studies (`/work/[project]`) and the Five Locks in detail (`/how/websites`, `/how/apps`) |
| `app/[locale]/not-found.tsx`, `[...rest]/` | The 404: the boat in thick fog |
| `components/pages/` | The inner pages, and `PageLife` (living motion, sound layer and pause control outside the film) |
| `components/WebScreen.tsx`, `AppScreen.tsx` | The concept projects' screens, drawn in HTML |
| `components/` | Header and menu, buttons, Noury's guide, preloader, scene counter |
| `components/scenes/` | One component per scene, plus their living layers (`Ambient.tsx`) |
| `components/motion/`, `lib/choreo.ts` | The scroll film: the director and each scene's camera move |
| `lib/hero-fx.ts` | The hero's ripples (WebGL) and the Ring's glass panes (canvas) |
| `lib/audio.ts`, `lib/sound.ts` | The synthesised sound, and the visitor's sound choice that drives it |
| `lib/tide.ts`, `components/motion/RouteTide.tsx` | The tide between pages (view transitions) and focus after a page change |
| `lib/meta.ts` | Each page's title, description, language alternates and share card |
| `public/og/` | The share cards (1200x630, one per language), drawn by `scripts/og-image.mjs` |
| `app/globals.css` | Tokens, type scale and all styles |
| `i18n/`, `proxy.ts` | Language routing (next-intl) |
| `public/scenes/` | Scene images: `name.webp` is 16:9, `name-m.webp` is 9:16 |
| `scripts/paint/` | The code that painted the stand-in scene images |
| `scripts/export-preview.mjs` | Builds a static copy of every page into `preview/` |
| `scripts/og-image.mjs` | Draws the share cards from the running site (needs Playwright) |
| `scripts/export-pages.mjs`, `.github/workflows/pages.yml` | The static build for GitHub Pages, and the workflow that deploys it |
| `lib/base.ts` | The folder the site is served from, for files in `public/` and the router |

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

With reduced motion, a short screen (a phone held sideways) or no JavaScript,
the page is the still stack of scenes, with no pinning, no parallax and the
text shown at once. Without JavaScript the city is already drained, so its
projects show, and the lever and logbook give way to email and WhatsApp links.

On a weak GPU the page is that still stack too, with each scene fading in and
out of the dark as it passes (native scroll-driven animation, where the
browser has it). The boot script in `components/motion/FilmBoot.tsx` judges
the GPU before the first paint: weak means the visitor asked to save data, the
device reports at most 1 GB of memory or 2 cores, there is no WebGL, or WebGL
is drawn in software. If the film starts but cannot hold its frame rate (the
middle frame of the first 90 drawn while scrolling takes over 45ms), the
director steps down to the same page at the scene in view. The verdict lasts
the visit. To force either version, set `nawwa:gpu` in local storage to `ok`
(the film) or `lite`; headless browsers draw WebGL in software, so test
scripts set `ok`.

## Interactions

- Hero: a press on the sea sends ripples through the reflection
  (`lib/hero-fx.ts`, one WebGL canvas that only runs while a ripple lives).
  Pressing and holding the Ring, by mouse, touch, Space or Enter, spreads its
  glass panes; letting go brings them back. Small hints appear after four idle
  seconds (`lib/idle.ts`).
- Websites: scrolling through the scene, or "Lower the tide", drains the sea;
  each project is a district, and changing project sends a wave across.
- Apps: scrolling, dragging the lens, clicking it, or the arrow keys turn the
  lens one facet at a time.
- Signal desk: drag the lever or use the three choices under it; the dial
  light follows. Answers are written in a handwriting face (Kalam, and Aref
  Ruqaa in Arabic). The simple form is always one link away.

Every interaction has a keyboard and a single-press way to do it. With
reduced motion, the results show without the travel (the tide drops, the lens
turns, the panes cross-fade) and the ripples are off.

## Sound

Off until the visitor chooses, on the threshold ("Enter with sound") or with
the Sound button in the header; the choice is remembered, and a returning
visitor who left it on hears it from their first click or key press. It is
synthesised live with the Web Audio API (`lib/audio.ts`), so there are no
sound files to load: a low bed of deep sea, distant wind and a soft drone,
and one layer per scene (the Ring's glass tone, muffled water in the passage,
running water as the tide drains, the lens's glass hum, lapping water in the
locks, rain on the signal desk's glass, a dawn chord, and fog with a far
foghorn on the 404). Layers crossfade over 1.5 seconds, the volume never goes
above 35%, and it pauses while the tab is hidden. Short sounds answer the
interactions: a drop for each ripple, glass for the Ring, a wave between
districts, a bell for each lens facet, a lock gate for each step, and the
lever's click. On phones it plays as ambient audio, so the silent switch
mutes it.

The brief names Howler.js and recorded sound; recordings can replace the
synthesis later behind the same `soundScene`, `soundSet` and `soundCue` calls.

## Performance and accessibility

Measured on the production build (Lighthouse 13, home page): performance 92
on mobile (simulated slow phone; LCP 2.3s, CLS 0) and 100 on desktop
(LCP 0.7s), accessibility 100 on both. Lighthouse's browser draws WebGL in
software, so these figures are for the weak-GPU version. The film builds each
scene's timeline only when the scene comes near, renders only the tracks near
the screen (`content-visibility: auto`), draws the hero's water at no more
than 1.25x pixel density and its glass at 1.5x (the brief allows 1.75), and
animates only `transform` and `opacity`.

Every page passes axe (WCAG 2.2 AA), including the menu, the entry screen and
the phone layouts. Text over the paintings was checked against the darkest
tenth of the picture behind it at several scroll points, in both languages,
from 360px phones to 1920px screens. Each scene's picture has a description
for screen readers, in both languages. The phone header keeps "Start a
project"; its language switch moves into the menu.

## Pages and languages

Every page exists in English (`/en/…`) and Arabic (`/ar/…`), with its own
title, description, language alternates and share card. AR | EN in the
header (in the menu, on phones) opens the
same page in the other language, and on the home page the same scene. Moving
between pages keeps the sound playing: the next page rises over the last like
a tide (a view transition; a plain change with reduced motion or in browsers
without them), and the new page's heading takes the focus.

