import type { UINoteBlock } from "@agents24/ui-blocks-contract";

import { BlockShell } from "../lib/block-shell";

export function NoteBlock({ block }: { block: UINoteBlock }) {
  return (
    <BlockShell block={block}>
      <div className="text-sm leading-relaxed text-slate-600">{block.text}</div>
    </BlockShell>
  );
}
