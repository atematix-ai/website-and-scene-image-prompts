/** Break a headline after each full stop, one sentence per line. */
export function Lines({ text }: { text: string }) {
  const parts = text.split(/(?<=[.؟?])\s+/);
  return (
    <>
      {parts.map((p, i) => (
        <span key={i} className="line">
          {p}
        </span>
      ))}
    </>
  );
}
