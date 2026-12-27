"use client";

import type { SiteCopy } from "@/content/site";
import { setStill, useStill } from "@/lib/still";

/**
 * Pauses the scenes' living motion. WCAG 2.2.2 asks for a control, since
 * that motion starts by itself and never ends. The label says what a press
 * does, so it carries no aria-pressed.
 */
export function MotionToggle({ t }: { t: SiteCopy }) {
  const still = useStill();
  return (
    <button type="button" className="motion-toggle t-mono" onClick={() => setStill(!still)}>
      <span className="motion-icon" aria-hidden="true" data-still={still || undefined} />
      {still ? t.ui.playMotion : t.ui.pauseMotion}
    </button>
  );
}
