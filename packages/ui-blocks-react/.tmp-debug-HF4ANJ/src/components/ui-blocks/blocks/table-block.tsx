import type { UITableBlock } from "@agents24/ui-blocks-contract";

import { BlockShell } from "../lib/block-shell";

export function TableBlock({ block }: { block: UITableBlock }) {
  return (
    <BlockShell block={block}>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr>
              {block.columns.map((column) => (
                <th
                  key={column}
                  className="border-b border-slate-200 px-2 py-2 text-left font-medium text-slate-500"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={`${block.id}-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td
                    key={`${block.id}-${rowIndex}-${cellIndex}`}
                    className="border-b border-slate-100 px-2 py-2 text-slate-700"
                  >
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
