/**
 * The path the site is served under: empty on its own domain, or a folder
 * such as "/website-and-scene-image-prompts" on GitHub Pages (set by
 * NAWWA_BASE_PATH at build time, see next.config.ts). Next adds it to links
 * and its own files; files in public/ and paths handed to the router need it
 * done by hand.
 */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** A file in public/, e.g. asset("/scenes/hero.webp"). */
export const asset = (path: string) => `${BASE}${path}`;

/** A path as the router wants it: without the base, which it adds itself. */
export function stripBase(path: string) {
  if (!BASE || !path.startsWith(BASE)) return path;
  const rest = path.slice(BASE.length);
  return rest === "" || /^[/?#]/.test(rest) ? rest || "/" : path;
}
