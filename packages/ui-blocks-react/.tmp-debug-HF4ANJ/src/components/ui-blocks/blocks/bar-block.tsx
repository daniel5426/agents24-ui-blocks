import type { UIChartBlock } from "@agents24/ui-blocks-contract";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { BlockShell } from "../lib/block-shell";
import { UI_BLOCKS_CHART_COLORS } from "../lib/theme";

export function BarBlock({ block }: { block: Extract<UIChartBlock, { kind: "bar" }> }) {
  return (
    <BlockShell block={block}>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={block.data} layout="vertical" margin={{ left: 8, right: 8 }}>
            <CartesianGrid horizontal={false} strokeDasharray="3 3" />
            <XAxis type="number" tickLine={false} axisLine={false} />
            <YAxis dataKey="label" type="category" width={90} tickLine={false} axisLine={false} />
            <Tooltip />
            <Bar dataKey="value" radius={4}>
              {block.data.map((entry, index) => (
                <Cell key={entry.label} fill={UI_BLOCKS_CHART_COLORS[index % UI_BLOCKS_CHART_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </BlockShell>
  );
}
