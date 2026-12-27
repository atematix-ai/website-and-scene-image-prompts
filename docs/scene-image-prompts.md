# SCENE IMAGE PROMPTS

Generate these first in any image model, then give them to the website builder with the file names shown.

**How to keep one look**
1. Generate `hero` first until you love it.
2. Use it as the style reference for every other image.
3. Paste the STYLE BLOCK at the end of every prompt.
4. Make 16:9 for desktop and 9:16 for mobile, at 2560px or more on the long side.

## STYLE BLOCK (add to every prompt)

> Cinematic dark surreal CGI, photoreal 3D render, night, near-black and deep indigo palette with steel-blue moonlight, one single warm amber light source, colossal scale contrast, volumetric light, low sea fog, wet mirror reflections, fine floating dust, subtle film grain, soft vignette, anamorphic wide lens, high dynamic range, large calm dark empty area on the left for text. No text, no letters, no logos, no watermark, no visible faces.

---

## 1. Hero: `hero`
> A tiny figure in a long oilskin coat, seen from behind, stands in a narrow wooden boat on an endless black mirror sea, holding a pole with one amber signal lamp. In front, right of centre, a colossal broken ring made of hundreds of stacked dark-glass panes rises half-sunk from the water, a thin molten amber seam running through it, its light falling as a long column on the water. Starry sky, distant black cliffs, thin fog.

**Separate layers for parallax** (same style reference):
- `hero-sky`: only the starry night sky and distant cliffs, empty sea horizon
- `hero-ring`: only the glass ring, isolated on pure black
- `hero-boat`: only the boat and figure, isolated on pure black
- `hero-fog`: only soft drifting fog, isolated on pure black

## 2. Passage: `passage`
> Point of view passing through the inside of a colossal ring of stacked dark-glass panes, huge translucent sheets sliding past the camera at different depths, thin amber light refracting along their edges, black sea visible beyond.

## 3. Websites, closed: `web-surface`
> High three-quarter view of a small boat with a coated figure and amber lamp on a still black sea. Deep under the surface an enormous sunken city glows amber, blurred by the water.

## 4. Websites, revealed: `web-city-1`, `web-city-2`, `web-city-3`
> The sea has drained away. A colossal wet stone city stands revealed, waterfalls pouring from its terraces, amber light in the streets reflecting on wet ground. In the centre rises one monumental object: **[OBJECT]**. A tiny coated figure looks up at it.

Replace [OBJECT] and add the weather for each file (temporary demo projects):
- `web-city-1` (Bonn House): a giant ceramic coffee cup, rising steam, warm drizzle
- `web-city-2` (Moftah Homes): a giant ornate metal key standing upright, clear night, distant city lights
- `web-city-3` (Korsi): a giant sculptural wooden chair, slow dust falling through moonlight

## 5. Applications: `app-lensroom`
> Interior of a gigantic lighthouse lantern room at night. A monumental Fresnel lens of concentric crystal prisms, three times taller than a person, glows from an amber core. Tall windows show the black sea with sweeping beams of light. A tiny coated figure stands below the lens, seen from behind. The glass facets are clean and empty, ready for screens to be placed inside.

## 6. Process: `process-locks`
> A staircase of five gigantic canal lock chambers climbing a sheer black cliff at night, massive dark steel gates, water spilling between levels. The lowest chambers glow amber from within, the upper ones are still dark. A tiny boat with an amber lamp waits in the second chamber.

## 7. Contact: `contact-desk`
> Close-up inside a ship's bridge at night. A large brass engine-order telegraph with a lever and a glowing blank dial stands on the right, beside an open logbook with empty cream pages under a small amber lamp. Rain on the dark window, blue moonlight on the metal. Dial and pages completely blank.

## 8. Footer: `footer-dawn`
> Very high aerial view over a dark sea at first dawn, a thin warm line on the horizon, a rugged coastline with one glowing harbour. A tiny boat leaves a long curved wake of golden light across the whole sea. Far away a colossal glass ring stands on the horizon. Large dark sky in the upper half.

For this one, replace "empty area on the left" in the style block with "empty area in the upper centre".

## 9. Guide character: `gull`
> A small mechanical seabird made of folded dark metal plates with thin amber seams and one round glowing blue glass eye, perched, three-quarter view, friendly and curious, isolated on pure black. Original character design.

---

# SHORT VIDEO LOOPS (optional, image-to-video)

Use the finished image as the first frame. 5-8 seconds, camera locked unless stated.

| File | Motion prompt |
|---|---|
| `hero-loop` | Water moves gently, fog drifts slowly, the lamp flickers, light shimmers along the amber seam. Seamless loop. |
| `passage-scrub` | Slow steady camera push forward through the glass panes. One continuous move. |
| `web-drain` | The water level drops smoothly and reveals the city, waterfalls run off the terraces. First frame `web-surface`, last frame `web-city-1`. |
| `app-loop` | The lens rotates slowly to the right, beams sweep across the sea outside. |
| `process-rise` | Water fills the chamber and the boat rises to the next level. |
| `footer-loop` | The horizon brightens slightly, the golden wake shimmers. |
