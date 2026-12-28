import type { SiteCopy } from "@/content/site";
import { Lines } from "@/lib/lines";
import { Stage } from "../Stage";
import { Track } from "../Track";
import { Panes } from "./Panes";
import { Dust } from "./Ambient";

export function Passage({ t }: { t: SiteCopy }) {
  return (
    <Track scene="passage" len={2.2} into="flare" revealAt={0.36} labelledBy="passage-title">
      <Stage plate="passage" alt={t.alts.passage} focus={{ x: 0.5, y: 0.5 }} fx={
          <>
            <Panes />
            <Dust />
          </>
        } />
      <div className="copy copy-center">
        <h2 id="passage-title" className="t-h2">
          <Lines text={t.passage.title} />
        </h2>
      </div>
    </Track>
  );
}
