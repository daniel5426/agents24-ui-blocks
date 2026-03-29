import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { UIBlocksBundleView, UIBlocksLoadingSkeleton } from "../src/index.js";

test("UIBlocksBundleView renders starter blocks", () => {
  const html = renderToStaticMarkup(
    <UIBlocksBundleView
      bundle={{
        title: "Client Activity",
        rows: [
          {
            blocks: [
              { kind: "kpi", id: "deals", span: 3, title: "Deals", value: "24" },
              {
                kind: "note",
                id: "dq",
                span: 9,
                title: "Data quality",
                text: "Based on partial booked deals."
              }
            ]
          }
        ]
      }}
    />
  );

  assert.match(html, /Client Activity/);
  assert.match(html, /Deals/);
  assert.match(html, /Data quality/);
});

test("UIBlocksLoadingSkeleton renders without app-local dependencies", () => {
  const html = renderToStaticMarkup(<UIBlocksLoadingSkeleton />);
  assert.match(html, /border-b border-slate-200/);
  assert.match(html, /bg-slate-900\/10/);
});
