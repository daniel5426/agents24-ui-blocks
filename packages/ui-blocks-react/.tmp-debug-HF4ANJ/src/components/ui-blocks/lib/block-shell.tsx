import type { PropsWithChildren } from "react";

import type { UIBlock } from "@agents24/ui-blocks-contract";

import { cx, spanClass } from "./layout";

export function BlockShell({
  block,
  children,
}: PropsWithChildren<{ block: UIBlock }>) {
  return (
    <section
      className={cx(
        "col-span-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm",
        spanClass(block.span),
      )}
    >
      <div className="px-4 pt-4 pb-2">
        <div className="text-sm font-semibold text-slate-900">{block.title}</div>
        {block.subtitle ? <div className="mt-0.5 text-xs text-slate-500">{block.subtitle}</div> : null}
      </div>
      <div className="px-4 pb-4">{children}</div>
      {block.footnote ? (
        <div className="border-t border-slate-200 px-4 py-2 text-[0.7rem] text-slate-500">
          {block.footnote}
        </div>
      ) : null}
    </section>
  );
}
