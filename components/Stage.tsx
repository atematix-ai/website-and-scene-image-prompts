import type { ReactNode } from "react";
import { vars } from "@/lib/hot";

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
 */
export function Stage({
  plate,
  focus,
  mobileFocus,
  priority = false,
  fx,
  children,
}: {
  plate: string;
  focus: Focus;
  mobileFocus?: Focus;
  priority?: boolean;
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
      <div className="stage" style={style} aria-hidden="true">
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet={`/scenes/${plate}-m.webp`} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/scenes/${plate}.webp`}
            alt=""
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
