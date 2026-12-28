import type { ReactNode } from "react";
import { vars } from "@/lib/hot";
import { asset } from "@/lib/base";

type Focus = { x: number; y: number };

/**
 * A painted plate that covers the scene. Desktop plates are 16:9, mobile
 * plates 9:16 (file name ending in -m). `focus` is the point of the plate
 * kept in view when the screen crops it. Children are hotspots, drawn above
 * the film vignette and positioned with `hot()`. `fx` are living layers
 * painted over the plate (fog, rain, light) that move with it.
 *
 * With motion on, both stages follow the scene's camera (--cam-s, --cam-x,
 * --cam-y on the frame) and the pointer (--px, --py), so hotspots stay
 * locked to the painting.
 *
 * `alt` describes the painting for people who cannot see it; without it the
 * plate is decoration (as on a link that names its own destination).
 */
export function Stage({
  plate,
  focus,
  mobileFocus,
  priority = false,
  alt,
  fx,
  children,
}: {
  plate: string;
  focus: Focus;
  mobileFocus?: Focus;
  priority?: boolean;
  alt?: string;
  fx?: ReactNode;
  children?: ReactNode;
}) {
  const style = vars({
    "--fx": focus.x,
    "--fy": focus.y,
    ...(mobileFocus ? { "--mfx": mobileFocus.x, "--mfy": mobileFocus.y } : {}),
  });
  return (
    <>
      <div className="stage" style={style} aria-hidden={alt ? undefined : true}>
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet={asset(`/scenes/${plate}-m.webp`)} />
          <img
            src={asset(`/scenes/${plate}.webp`)}
            alt={alt ?? ""}
            decoding="async"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
          />
        </picture>
        {fx}
      </div>
      {children ? (
        <div className="stage stage-hot" style={style}>
          {children}
        </div>
      ) : null}
    </>
  );
}
