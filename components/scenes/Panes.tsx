import type { CSSProperties } from "react";

/** Glass panes of the Ring that the camera passes through in the Passage.
 *  x, y, w, h: % of the screen; z: starting depth (px, negative is far);
 *  r: turn in degrees. The director moves them towards the camera. */
const PANES = [
  { x: 4, y: 8, w: 22, h: 70, z: -2500, r: 38 },
  { x: 74, y: 4, w: 24, h: 78, z: -2250, r: -36 },
  { x: 16, y: -6, w: 30, h: 46, z: -1950, r: 24 },
  { x: 58, y: 40, w: 30, h: 62, z: -1700, r: -28 },
  { x: -4, y: 30, w: 26, h: 76, z: -1400, r: 42 },
  { x: 70, y: -10, w: 28, h: 58, z: -1150, r: -40 },
  { x: 22, y: 50, w: 24, h: 60, z: -850, r: 30 },
  { x: 62, y: 12, w: 20, h: 66, z: -560, r: -34 },
  { x: 2, y: -4, w: 26, h: 64, z: -280, r: 44 },
];

export function Panes() {
  return (
    <div className="panes" aria-hidden="true">
      {PANES.map((p, i) => (
        <span
          key={i}
          className="pane"
          data-z={p.z}
          data-r={p.r}
          style={{ "--x": `${p.x}%`, "--y": `${p.y}%`, "--w": `${p.w}%`, "--h": `${p.h}%` } as CSSProperties}
        />
      ))}
    </div>
  );
}
