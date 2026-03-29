import type { UICompareBlock } from "@agents24/ui-blocks-contract";

import { BlockShell } from "../lib/block-shell";
import { UI_BLOCKS_CHART_COLORS } from "../lib/theme";

function CompareRow({
  color,
  label,
  pct,
  value,
}: {
  color: string;
  label: string;
  pct: number;
  value: number;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm text-slate-500">{label}</span>
        <span className="text-lg font-semibold tabular-nums text-slate-900">{value.toLocaleString()}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full" style={{ backgroundColor: color, width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CompareBlock({ block }: { block: UICompareBlock }) {
  const max = Math.max(block.leftValue, block.rightValue, 1);

  return (
    <BlockShell block={block}>
      <div className="space-y-4">
        <CompareRow
          color={UI_BLOCKS_CHART_COLORS[0]}
          label={block.leftLabel}
          pct={(block.leftValue / max) * 100}
          value={block.leftValue}
        />
        <CompareRow
          color={UI_BLOCKS_CHART_COLORS[1]}
          label={block.rightLabel}
          pct={(block.rightValue / max) * 100}
          value={block.rightValue}
        />
        {block.delta ? <div className="text-xs text-slate-500">{block.delta}</div> : null}
      </div>
    </BlockShell>
  );
}
