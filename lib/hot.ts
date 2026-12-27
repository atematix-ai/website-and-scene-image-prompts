import type { CSSProperties } from "react";

type Pt = readonly [number, number] | { readonly x: number; readonly y: number };

const xy = (p: Pt) => ("x" in p ? [p.x, p.y] : p) as readonly [number, number];

/** Position a hotspot at a point of the desktop plate and of the mobile plate. */
export function hot(desktop: Pt, mobile?: Pt, extra?: Record<string, string | number>): CSSProperties {
  const [x, y] = xy(desktop);
  const style: Record<string, string | number> = { "--x": x, "--y": y, ...extra };
  if (mobile) {
    const [mx, my] = xy(mobile);
    style["--mx"] = mx;
    style["--my"] = my;
  }
  return style as CSSProperties;
}

export function vars(v: Record<string, string | number>): CSSProperties {
  return v as CSSProperties;
}
