import type { UIChartBlock } from "@agents24/ui-blocks-contract";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { BlockShell } from "../lib/block-shell";
import { UI_BLOCKS_CHART_COLORS } from "../lib/theme";

export function PieBlock({ block }: { block: Extract<UIChartBlock, { kind: "pie" }> }) {
  return (
    <BlockShell block={block}>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_160px]">
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={block.data} dataKey="value" nameKey="label" innerRadius={42} outerRadius={78}>
                {block.data.map((entry, index) => (
                  <Cell key={entry.label} fill={UI_BLOCKS_CHART_COLORS[index % UI_BLOCKS_CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-2 self-center">
          {block.data.map((item, index) => (
            <div key={item.label} className="flex items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: UI_BLOCKS_CHART_COLORS[index % UI_BLOCKS_CHART_COLORS.length] }}
                />
                <span className="text-slate-500">{item.label}</span>
              </div>
              <span className="font-medium tabular-nums text-slate-900">{item.value.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </BlockShell>
  );
}
