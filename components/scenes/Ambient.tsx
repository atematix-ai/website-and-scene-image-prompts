import type { CSSProperties } from "react";

/**
 * Living layers painted over a plate: drifting fog, floating dust, rain on
 * glass, sweeping beams, flickering lamps. Pure CSS loops on transform and
 * opacity. They run only with motion allowed, only in the scene on screen,
 * and stop with the "Pause motion" control.
 */

type Pt = readonly [number, number];

const pos = (at: Pt, mAt?: Pt, extra?: Record<string, string | number>) =>
  ({
    "--x": at[0],
    "--y": at[1],
    ...(mAt ? { "--mx": mAt[0], "--my": mAt[1] } : {}),
    ...extra,
  }) as CSSProperties;

/** Two sheets of low fog drifting at different speeds, from `top` (0..1) down. */
export function Fog({ top = 0.5, tone = "cold" }: { top?: number; tone?: "cold" | "warm" }) {
  return (
    <div className="fx fog" data-tone={tone} style={{ "--top": top } as CSSProperties} aria-hidden="true">
      <span className="alive" />
      <span className="alive" />
    </div>
  );
}

/** Dust falling slowly through still air. */
export function Dust() {
  return (
    <div className="fx dust" aria-hidden="true">
      <span className="alive" />
      <span className="alive" />
    </div>
  );
}

/** Rain running down a window, between `top` and `bottom` (0..1). */
export function Rain({ top = 0, bottom = 1 }: { top?: number; bottom?: number }) {
  return (
    <div
      className="fx rain"
      style={{ "--top": top, "--bottom": bottom } as CSSProperties}
      aria-hidden="true"
    >
      <span className="alive" />
      <span className="alive" />
    </div>
  );
}

/** The lighthouse beams sweeping the sea outside the lens room, from the
 *  lens at `at` (and `mAt` on tall screens). */
export function Beams({ at, mAt }: { at: Pt; mAt?: Pt }) {
  return (
    <>
      <div className="hot fx-beams" style={pos(at, mAt)} aria-hidden="true">
        <span className="beam alive" />
        <span className="beam beam-2 alive" />
      </div>
      <Dust />
    </>
  );
}

/** A warm light that breathes or flickers at a point of the plate. */
export function Glow({
  at,
  mAt,
  size = 0.08,
  kind = "flicker",
  className = "",
}: {
  at: Pt;
  mAt?: Pt;
  size?: number;
  kind?: "flicker" | "breathe" | "shimmer";
  className?: string;
}) {
  return (
    <span
      className={`hot fx-glow alive ${className}`.trim()}
      data-kind={kind}
      style={pos(at, mAt, { "--size": size })}
      aria-hidden="true"
    />
  );
}
