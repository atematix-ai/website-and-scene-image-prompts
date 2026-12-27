import type { CSSProperties, ReactNode } from "react";

export type Veil = "flare" | "water" | "fog" | "dawn" | "dark";

/**
 * One scene of the film. The outer element is the scroll track; the inner
 * `.scene` is the full-screen frame.
 *
 * With motion on (html.motion), the track is `len` screens tall and the frame
 * sticks to the top while the track scrolls past, so the scene holds still
 * and the scroll drives its camera. Tracks overlap by one screen, so the next
 * frame takes over exactly where this one lets go, hidden behind the `into`
 * veil (the physical element the camera passes through: flare, water, fog,
 * dawn fog or darkness). Without motion, every track is one screen tall and
 * the page scrolls normally.
 */
export function Track({
  as: Tag = "section",
  id,
  scene,
  len,
  into,
  revealAt,
  labelledBy,
  className = "",
  frame,
  children,
}: {
  as?: "section" | "footer";
  id?: string;
  scene: string;
  len: number;
  into?: Veil;
  revealAt?: number;
  labelledBy: string;
  className?: string;
  frame?: Record<string, string | number | boolean | undefined>;
  children: ReactNode;
}) {
  return (
    <Tag
      id={id}
      className="track"
      data-scene={scene}
      data-into={into}
      data-reveal-at={revealAt}
      aria-labelledby={labelledBy}
      style={{ "--len": len } as CSSProperties}
    >
      <div className={`scene scene-${scene} ${className}`.trim()} {...frame}>
        {children}
      </div>
    </Tag>
  );
}
