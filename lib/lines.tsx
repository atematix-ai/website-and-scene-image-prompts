import type { CSSProperties } from "react";

/**
 * Break a headline after each full stop, one sentence per line. Each line is
 * a mask with the text inside it, so the film can raise the lines into view.
 */
export function Lines({ text }: { text: string }) {
  const parts = text.split(/(?<=[.؟?])\s+/);
  return (
    <>
      {parts.map((p, i) => (
        <span key={i} className="line" style={{ "--i": i } as CSSProperties}>
          <span>{p}</span>
        </span>
      ))}
    </>
  );
}
