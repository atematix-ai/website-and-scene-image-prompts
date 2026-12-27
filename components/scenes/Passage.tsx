import type { SiteCopy } from "@/content/site";
import { Stage } from "../Stage";

export function Passage({ t }: { t: SiteCopy }) {
  return (
    <section className="scene scene-passage" data-scene="passage" aria-labelledby="passage-title">
      <Stage plate="passage" focus={{ x: 0.5, y: 0.5 }} />
      <div className="copy copy-center">
        <h2 id="passage-title" className="t-h2">
          {t.passage.title}
        </h2>
      </div>
    </section>
  );
}
