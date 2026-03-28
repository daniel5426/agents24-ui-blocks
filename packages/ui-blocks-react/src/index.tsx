import type {
  UIBlock,
  UIBlocksBundle,
  UIBlocksRow,
  UICompareBlock,
  UINoteBlock,
  UITableBlock
} from "@agents24/ui-blocks-contract";
import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

export type UIBlocksRendererOverrides = {
  renderKPI?: (block: Extract<UIBlock, { kind: "kpi" }>) => React.ReactNode;
  renderChart?: (block: Extract<UIBlock, { kind: "pie" | "bar" }>) => React.ReactNode;
  renderCompare?: (block: UICompareBlock) => React.ReactNode;
  renderTable?: (block: UITableBlock) => React.ReactNode;
  renderNote?: (block: UINoteBlock) => React.ReactNode;
};

export type UIBlocksBundleViewProps = {
  bundle: UIBlocksBundle;
  className?: string;
  overrides?: UIBlocksRendererOverrides;
};

const COLORS = [
  "var(--ui-blocks-chart-1, #0f766e)",
  "var(--ui-blocks-chart-2, #1d4ed8)",
  "var(--ui-blocks-chart-3, #b45309)",
  "var(--ui-blocks-chart-4, #7c3aed)",
  "var(--ui-blocks-chart-5, #be123c)"
];

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function spanClass(span: number): string {
  if (span === 12) return "md:col-span-12";
  if (span === 11) return "md:col-span-11";
  if (span === 10) return "md:col-span-10";
  if (span === 9) return "md:col-span-9";
  if (span === 8) return "md:col-span-8";
  if (span === 7) return "md:col-span-7";
  if (span === 6) return "md:col-span-6";
  if (span === 5) return "md:col-span-5";
  if (span === 4) return "md:col-span-4";
  if (span === 3) return "md:col-span-3";
  return "md:col-span-3";
}

function normalizeRow(row: UIBlocksRow): UIBlocksRow {
  const blocks = row.blocks;
  const totalSpan = blocks.reduce((sum, block) => sum + block.span, 0);

  if (blocks.length === 1 && blocks[0]?.span !== 12) {
    return { blocks: blocks.map((block) => ({ ...block, span: 12 })) };
  }
  if (totalSpan >= 12) {
    return row;
  }
  if (blocks.length === 2) {
    return { blocks: blocks.map((block) => ({ ...block, span: 6 })) };
  }
  if (blocks.length === 3) {
    return { blocks: blocks.map((block) => ({ ...block, span: 4 })) };
  }
  if (blocks.length === 4) {
    return { blocks: blocks.map((block) => ({ ...block, span: 3 })) };
  }
  return row;
}

function BlockShell({
  block,
  children
}: {
  block: UIBlock;
  children: React.ReactNode;
}) {
  return (
    <section
      key={block.id}
      className={cx(
        "col-span-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm",
        spanClass(block.span)
      )}
    >
      <div className="px-4 pt-4 pb-2">
        <div className="text-sm font-semibold text-slate-900">{block.title}</div>
        {block.subtitle ? <div className="mt-0.5 text-xs text-slate-500">{block.subtitle}</div> : null}
      </div>
      <div className="px-4 pb-4">{children}</div>
      {block.footnote ? (
        <div className="border-t border-slate-200 px-4 py-2 text-[0.7rem] text-slate-500">{block.footnote}</div>
      ) : null}
    </section>
  );
}

function renderCompare(block: UICompareBlock) {
  const max = Math.max(block.leftValue, block.rightValue, 1);

  return (
    <BlockShell block={block}>
      <div className="space-y-4">
        <CompareRow
          color={COLORS[0]}
          label={block.leftLabel}
          pct={(block.leftValue / max) * 100}
          value={block.leftValue}
        />
        <CompareRow
          color={COLORS[1]}
          label={block.rightLabel}
          pct={(block.rightValue / max) * 100}
          value={block.rightValue}
        />
        {block.delta ? <div className="text-xs text-slate-500">{block.delta}</div> : null}
      </div>
    </BlockShell>
  );
}

function CompareRow({
  color,
  label,
  pct,
  value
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

function renderTable(block: UITableBlock) {
  return (
    <BlockShell block={block}>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr>
              {block.columns.map((column) => (
                <th key={column} className="border-b border-slate-200 px-2 py-2 text-left font-medium text-slate-500">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={`${block.id}-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td key={`${block.id}-${rowIndex}-${cellIndex}`} className="border-b border-slate-100 px-2 py-2 text-slate-700">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BlockShell>
  );
}

function renderNote(block: UINoteBlock) {
  return (
    <BlockShell block={block}>
      <div className="text-sm leading-relaxed text-slate-600">{block.text}</div>
    </BlockShell>
  );
}

function renderChart(block: Extract<UIBlock, { kind: "pie" | "bar" }>) {
  if (block.kind === "pie") {
    return (
      <BlockShell block={block}>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_160px]">
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={block.data} dataKey="value" nameKey="label" innerRadius={42} outerRadius={78}>
                  {block.data.map((entry, index) => (
                    <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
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
                  <span className="size-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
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
                <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </BlockShell>
  );
}

function renderBlock(block: UIBlock, overrides?: UIBlocksRendererOverrides) {
  if (block.kind === "kpi") {
    if (overrides?.renderKPI) {
      return <React.Fragment key={block.id}>{overrides.renderKPI(block)}</React.Fragment>;
    }
    return (
      <React.Fragment key={block.id}>
        <BlockShell block={block}>
          <div className="text-3xl font-semibold tabular-nums text-slate-900">{block.value}</div>
        </BlockShell>
      </React.Fragment>
    );
  }
  if (block.kind === "pie" || block.kind === "bar") {
    return overrides?.renderChart ? (
      <React.Fragment key={block.id}>{overrides.renderChart(block)}</React.Fragment>
    ) : (
      <React.Fragment key={block.id}>{renderChart(block)}</React.Fragment>
    );
  }
  if (block.kind === "compare") {
    return overrides?.renderCompare ? (
      <React.Fragment key={block.id}>{overrides.renderCompare(block)}</React.Fragment>
    ) : (
      <React.Fragment key={block.id}>{renderCompare(block)}</React.Fragment>
    );
  }
  if (block.kind === "table") {
    return overrides?.renderTable ? (
      <React.Fragment key={block.id}>{overrides.renderTable(block)}</React.Fragment>
    ) : (
      <React.Fragment key={block.id}>{renderTable(block)}</React.Fragment>
    );
  }
  if (block.kind === "note") {
    return overrides?.renderNote ? (
      <React.Fragment key={block.id}>{overrides.renderNote(block)}</React.Fragment>
    ) : (
      <React.Fragment key={block.id}>{renderNote(block)}</React.Fragment>
    );
  }
  return null;
}

export function UIBlocksBundleView({ bundle, className, overrides }: UIBlocksBundleViewProps) {
  const normalizedRows = bundle.rows.map(normalizeRow);

  return (
    <div className={cx("space-y-4", className)}>
      {bundle.title || bundle.subtitle ? (
        <div>
          {bundle.title ? <div className="text-sm font-semibold text-slate-900">{bundle.title}</div> : null}
          {bundle.subtitle ? <div className="mt-0.5 text-xs text-slate-500">{bundle.subtitle}</div> : null}
        </div>
      ) : null}

      {normalizedRows.map((row, index) => (
        <div key={`row-${index}`} className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {row.blocks.map((block) => renderBlock(block, overrides))}
        </div>
      ))}
    </div>
  );
}

export function UIBlocksLoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="h-4 w-40 rounded bg-slate-200" />
        <div className="h-3 w-56 rounded bg-slate-100" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={`kpi-${index}`} className="col-span-1 rounded-lg border border-slate-200 bg-white p-4 md:col-span-3">
            <div className="h-3 w-20 rounded bg-slate-100" />
            <div className="mt-4 h-8 w-16 rounded bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
