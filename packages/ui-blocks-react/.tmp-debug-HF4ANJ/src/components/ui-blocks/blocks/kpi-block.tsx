import type { UIKPIBlock } from "@agents24/ui-blocks-contract";

import { BlockShell } from "../lib/block-shell";

export function KPIBlock({ block }: { block: UIKPIBlock }) {
  return (
    <BlockShell block={block}>
      <div className="text-3xl font-semibold tabular-nums text-slate-900">{block.value}</div>
    </BlockShell>
  );
}
