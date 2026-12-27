# MASTER PROMPT: Cinematic Scroll-World Website (Websites + Apps studio)

Copy everything below into your AI builder. All company details are TEMPORARY demo data, listed in section 0.

---

## 0. ROLE AND GOAL

Act as an award-level creative director and senior creative front-end developer. Build a complete, production-ready website for **Nawwa Studio**, a studio that does only two things: **websites** and **mobile/web applications**.

The site must feel like walking through one continuous night film, not like scrolling a landing page. Every section is a full-screen cinematic CGI scene. Text is small in quantity, large in confidence, and sits directly on the image.

**Company data (TEMPORARY, will be replaced):**
- Company name: Nawwa Studio (Arabic: نوّة)
- City: Alexandria, Egypt
- Email: hello@nawwa.example   WhatsApp: +20 100 000 0000
- Tagline: "Calm work for deep water."
- Guide character name: Noury
- Languages: English (default) + Arabic with full RTL
- Social links: Instagram, LinkedIn, Behance, YouTube (all href="#")

**Website projects (fictional demos):**
1. **Bonn House**: online store for a coffee roaster. District object: a giant coffee cup, steam and warm drizzle.
2. **Moftah Homes**: property website with a live unit finder. District object: a giant key, clear night with city lights.
3. **Korsi**: furniture catalogue with a 3D viewer. District object: a giant chair, slow falling dust in moonlight.

**App projects (fictional demos):**
1. **Dorak**: clinic booking and live queue. Screens: home, booking, queue number.
2. **Sekka**: delivery tracking for small shops. Screens: orders, live map, delivered.
3. **Hessa**: private lessons and schedules. Screens: teachers, calendar, lesson.

**Data rules:**
- Put ALL of the data above in one file, `/content/site.ts`, so it can be replaced in one place. Never hard-code it in components.
- Show a small "Concept project" label on every demo project. Link all store and project buttons to "#".
- Design simple original screens for the demo projects.
- Do not add testimonials, awards, client logos or statistics.
- Set the site to `noindex` until the real data is in.

---

## 1. STYLE DNA (follow strictly)

Style name: **Cinematic Nocturne / Immersive Scrollytelling / Dark Surreal CGI**

1. **One world, many scenes.** All sections belong to one universe with the same light, weather and character. No generic section backgrounds.
2. **Tiny human, colossal object.** Each scene pairs a small silhouetted figure with one monumental, mysterious object. Scale contrast creates the awe.
3. **Cold world, one warm light.** About 85% near-black, indigo and steel blue. About 10% moonlight white. About 5% molten amber/gold. Gold always means "alive, important, interactive".
4. **Metaphor instead of illustration.** Each service is a physical object in the world. Never use icons, stock photos, laptops, or phone mockups floating on gradients.
5. **Diegetic UI.** Where possible, the interface is part of the scene: a lever chooses the service, a lens switches the project.
6. **Full-bleed, no cards.** No boxed cards, no bento grid, no glass panels, no coloured section bands. Text sits on dark, quiet zones of the picture.
7. **Short, calm copy.** Headline of 2-6 words with a full stop. One supporting sentence of up to 15 words. No exclamation marks, no buzzwords.
8. **Editorial restraint.** Huge empty space, thin 1px lines, small tracked labels, one or two buttons per scene.
9. **Film finish.** Volumetric light, haze, fine grain, wet reflections, soft vignette, floating dust.
10. **Time passes.** The page starts at deep midnight and ends at first dawn. Colour temperature warms slightly from scene to scene.

---

## 2. ORIGINAL WORLD (our own story)

World title: **"The Night Tide"**. An endless black mirror sea under a huge sky.

- **The Pilot:** small figure in a long oilskin coat, standing in a narrow wooden boat, seen from behind, face never visible, holding a pole with one amber signal lamp.
- **The Ring:** a colossal broken ring made of hundreds of stacked dark-glass panes, half-sunk in the sea. One thin amber seam runs through it. The panes are a quiet reference to browser windows and app screens.
- **The Gull:** a small folded-metal mechanical seabird with one glowing blue eye. It is the site guide and perches somewhere different in every scene.
- **The Wake:** a thin line of light left behind the boat. It connects every scene and acts as the scroll thread.

**Originality rule:** do not use deserts, dunes, floating diamond crystals, crescent moons beside crystals, stone monolith doors, lantern-carrying cloaked travellers, armillary rings, vintage radios, or an Earth-from-orbit footer. Do not copy text, names, images, or code from any existing studio website.

---

## 3. DESIGN TOKENS

**Colour**
```css
--void:        #02030A;  /* page base, browser theme-color */
--abyss:       #060A18;  /* overlays, menu */
--indigo:      #0B1230;  /* radial glow behind the preloader */
--steel:       #24344F;  /* mist, mid tones */
--moon:        #F0F4FF;  /* headings, primary button fill */
--mist:        #C3CBDD;  /* body text */
--slate:       #8A94AB;  /* labels, inactive items */
--champagne:   #E9DEC4;  /* outline-button borders, tagline */
--amber:       #FFB04A;  /* active light, focus, seams */
--ember:       #C8691C;  /* deep glow, only inside images */
--hairline:    rgba(240,244,255,.14);
```
Never use flat purple gradients, neon cyan/pink, or gold text fills.

**Typography**
- Display and headings: neo-grotesk, medium weight, tight. Use "Neue Montreal" or "Suisse Int'l" if licensed, otherwise "Instrument Sans" or "Inter Tight".
- UI and body: "Manrope", 400/500.
- Coordinates, counters, small technical labels: "JetBrains Mono", 400.
- Arabic (if used): "IBM Plex Sans Arabic", 400/500.

| Role | Size | Line height | Tracking |
|---|---|---|---|
| H1 | clamp(2.75rem, 5vw, 5.5rem) | 1.0 | -0.04em |
| H2 | clamp(2.25rem, 3.8vw, 4rem) | 1.05 | -0.035em |
| Menu items | clamp(3rem, 6.5vw, 6.5rem) | 1.0 | -0.05em |
| Body | 1.0625rem | 1.45 | -0.01em |
| Button | .875rem uppercase | 1 | -0.01em |
| Eyebrow label | .75rem uppercase | 1.2 | +0.16em |
| Wordmark | 1.125rem uppercase | 1 | +0.5em |

For Arabic: letter-spacing always 0, no uppercase, line height +0.15.

**Layout**
- Page margin 4vw desktop, 20px mobile. 12 columns.
- Text block max width 560px, usually on the left, vertically centred slightly low.
- The main object sits at 55-75% of the width. Vary it: at least one scene is centred and one has the text at the bottom.
- Text zones get a soft dark radial gradient painted into the scene, never a visible box.

---

## 4. COMPONENTS

- **Header:** fixed, transparent, with a soft top-to-bottom black fade. Left: wide-tracked wordmark. Right: "Start a project" (bright), "Menu" (dim), animated 5-bar sound toggle + "Sound", language switch "AR | EN".
- **Primary button:** full pill, `--moon` fill, near-black text, 44px high, 28px side padding. Hover: a slow band of light passes across and the button lifts 1px.
- **Secondary button:** full pill, transparent dark fill, 1px `--champagne` border at 55% opacity. Hover: border turns amber with a soft inner glow.
- **Signature button (one per scene):** its shape comes from the scene. Websites: a frame with four water-level ticks. Apps: a rounded screen-shaped button with a tiny dawn gradient inside. Process: a pill with a circular arrow at the end.
- **Vertical case selector:** a thin vertical line with short ticks. Project names are stacked beside it, active one white, the rest `--slate`. The tick grows and turns amber when active.
- **Scene counter:** bottom right, monospace 01-07 with an underline on the active number and the scene name.
- **Full-screen menu:** `--void` background, rows split by hairlines. Each row: small number, giant service name, sub-links on the right. Footer row: email, WhatsApp, "Start a project". Traps focus and closes with Esc.
- **Gull guide:** small button (44px minimum) in the scene with tooltip "Ask Noury". Opens a small panel with 4 prewritten questions and answers: price, timeline, process, contact. No AI backend unless requested.
- **Custom cursor:** none. Keep the native cursor. Use a soft light that follows the pointer inside scenes only.

---

## 5. PAGE STRUCTURE

### Scene 0: Threshold (preloader)
Near-black screen with a soft indigo radial glow. Centred tracked wordmark, and below it a thin line that fills with real loading progress. When ready, two choices appear: **"Enter with sound"** (outlined pill with sound bars) and **"Enter quietly"** (text only). Small note: "You can change this later in the header." Return visitors skip it. Never hold the user for more than 4 seconds.

### Scene 1: Hero, midnight
**Picture:** the black mirror sea, the Pilot's boat small in the lower centre, the colossal glass Ring at right with its amber seam reflected in a long column of light on the water. Stars, faint sea fog, distant cliffs.
**H1:** "Websites and apps. Built like worlds."
**Text:** "Nawwa Studio is a studio in Alexandria. We design and build both, end to end."
**Buttons:** "See the work" / "Start a project"
**Hidden interactions:**
- "Touch the water": click makes ripples that bend the reflection.
- "Hold the Ring": press and hold (mouse, touch, Space or Enter) separates the glass panes and spreads them in the air. Release reassembles them.
Hints are tiny `--slate` labels that appear after 4 seconds of idle time.

### Scene 2: Passage (no selling text)
Camera moves through the Ring. Panes slide past the lens at different depths. One line only: "Everything starts below the surface."

### Scene 3: Websites, "The city under the tide"
**Picture:** the boat floats above a dark surface. Under the water, a huge sunken city glows amber.
**Eyebrow:** WEBSITES
**H2:** "Every site is a place."
**Text:** "Three of ours are under this water." (match the number to the real project count)
**Button:** "Lower the tide"
**Interaction:** click or scroll drains the sea. Water falls down the towers, wet stone reflects light, and the city is revealed. The vertical case selector fades in. Each project is a different district with its own object, light and weather, designed from the client's real business. Switching projects sends a wave across the screen that reveals the next district.
**Per project:** type, one line, "View case study", and "How we build websites".

### Scene 4: Applications, "The lens room"
**Picture:** inside the top of a giant lighthouse. A monumental Fresnel lens, three times the height of the Pilot, turns slowly. App screens live inside its glass facets as refracted light. Beams sweep over the night sea outside.
**Eyebrow:** APPLICATIONS
**H2:** "An app is a light people carry."
**Text:** "iOS, Android and web apps, from first sketch to store release."
**Interaction:** drag or scroll rotates the lens. Each facet that faces the viewer lights up and shows one app project with its real screens. Snap softly between facets. Arrow keys work too.
**Buttons:** "Discuss an app" / "How we build apps"

### Scene 5: Process, "Five locks"
**Picture:** a staircase of five gigantic canal locks climbing a black cliff. The boat rises one lock at a time. Each filled lock glows.
**H2:** "Five steps up. No surprises."
**Steps, each with "What we do", "What you approve", "What we need from you":**
1. Brief  2. Idea and prototype  3. Full design  4. Development  5. Testing and launch
Pinned scene. Scroll fills each lock and lifts the boat, and the text of the current step crossfades on the left.

### Scene 6: Start a project, "The signal desk"
**Picture:** close-up of a ship's bridge at night. A large brass engine-order telegraph with a lever, a glowing dial, an open logbook, rain on the window.
**H2:** "Give the order."
**Diegetic form:** the lever selects **Website / App / Both**, and the dial light moves. The logbook then asks one question at a time: (1) What are you building? (2) Who is it for? (3) Any deadline? (4) Budget range? (5) How do we reach you? Answers appear in handwriting-style ink on the page. Final buttons: "Send" and "Send on WhatsApp".
Underneath it must be a real accessible HTML form with labels, validation, error and success states. Offer "Use the simple form" as a visible link.

### Scene 7: Contact and footer, "First dawn"
**Picture:** the camera rises high above the coastline at first light. The boat's wake draws a glowing line across the whole sea to a harbour marked Alexandria. The Ring is far away on the horizon.
**Content:** eyebrow CONTACT, giant clickable email with "copy", tagline "Calm work for deep water.". Social links placed as small lit buoys along a thin curved line. Bottom row: Websites, Applications, Process, Back to top.

### Inner pages
- `/work/[project]`: opening scene from its district, the problem, the idea, the key screens, real result (only if provided), next project.
- `/how/websites` and `/how/apps`: the Five Locks journey in detail.
- `404`: the boat in thick fog with "Nothing on this bearing." and a link home.

---

## 6. MOTION LANGUAGE

- **Scroll choreography:** each main scene is a pinned section 200-300vh long. Scroll drives the camera: push-in, tilt, parallax, reveal. Use smoothing but keep native scroll. Never hijack or snap the full page.
- **Depth:** every scene is 4-6 parallax layers: sky, far land, object, mist, figure, foreground. Pointer movement shifts layers by 6-18px with slow easing.
- **Scene transitions:** always through a physical element: water, fog, light flare, darkness. Never a plain fade or a slide.
- **Text reveal:** headline lines rise from a mask, 900ms, 80ms stagger. Body fades in 200ms later. Reveal once only.
- **Easing:** `cubic-bezier(.16,1,.3,1)` for reveals, `cubic-bezier(.65,0,.35,1)` for camera moves. Hover 250-400ms.
- **Always alive:** slow water, drifting fog, lamp flicker, lens rotation, gull blinking. All subtle.
- **No** bouncing, spinning icons, typewriter effects, marquees, or number counters.

## 7. SOUND

Off until the visitor chooses. Low ambient bed of deep sea, distant wind and a soft drone. Each scene adds one layer: water draining, glass hum, lock gates, lever click. Crossfade 1.5s, volume at most 35%. Pause when the tab is hidden. Remember the choice.

---

## 8. TECH

- Next.js (App Router) + TypeScript + Tailwind CSS with the tokens above as CSS variables.
- GSAP + ScrollTrigger for scroll timelines, Lenis for smoothing.
- React Three Fiber + drei + postprocessing for the Ring, the water surface and the lens. Other scenes use layered 2.5D image plates with a displacement/ripple shader.
- Scrub-heavy moments (draining the sea, lock rise) use a WebP/AVIF frame sequence on canvas, or a short all-keyframe MP4.
- Howler.js for sound. next-intl for languages with full RTL mirroring for Arabic.
- If you cannot use these libraries, get as close as possible with plain HTML, CSS, JS and one canvas. Keep the same scenes and art direction.

**Assets:** use `/public/scenes/` with these names: `hero-sky`, `hero-ring`, `hero-boat`, `hero-fog`, `passage`, `web-surface`, `web-city-1..3`, `app-lensroom`, `process-locks`, `contact-desk`, `footer-dawn`, `gull`. If an image is missing, build a procedural placeholder in the same palette (gradient sky, noise fog, shader water, silhouette shapes) and list what is missing. Do not use random stock images.

---

## 9. RESPONSIVE, PERFORMANCE, ACCESSIBILITY

- **Mobile:** recompose every scene as a vertical 9:16 picture. Object in the top 55%, text at the bottom, full-width buttons. Replace heavy 3D with plates and light parallax. Use `100svh`.
- **Performance:** LCP under 2.5s, 60fps on a mid-range laptop, DPR capped at 1.75. First load under 2.5MB, each later scene lazy-loaded one scene ahead. Render only the visible scene.
- **Fallback:** if WebGL is weak or missing, show still scene pictures with simple fades. The site must still look finished.
- **`prefers-reduced-motion`:** no pinning, no parallax, still scenes, instant text.
- **Accessibility:** WCAG AA contrast, visible amber focus ring, skip link, all interactions usable by keyboard, real buttons and links, alt text for each scene. All content exists as real HTML, not inside canvas.
- **SEO:** semantic headings, per-page metadata, Open Graph image from the hero scene, Organization schema, sitemap.

---

## 10. BUILD ORDER

1. Tokens, fonts, header, menu, buttons.
2. All scenes as static full-screen compositions, desktop and mobile. **Stop and show me. The site must already look stunning with zero animation.**
3. Scroll choreography and transitions.
4. Interactions: ripples, hold the Ring, lower the tide, rotate the lens, lever form.
5. Sound, languages, inner pages.
6. Performance, accessibility and fallback pass.

## 11. FINAL CHECK (fix before delivering)

- Does every scene have one colossal object, one tiny figure and one warm light?
- Could any section belong to a generic SaaS template? If yes, redesign it.
- Are there any cards, icon grids, gradient blobs or fake statistics? Remove them.
- Is all text readable over the brightest frame of its scene?
- Is there a clear way to start a project from every screen?
- Do all scenes look like the same film?
