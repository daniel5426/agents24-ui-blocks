import assert from "node:assert/strict";
import test from "node:test";

import { UI_BLOCKS_OUTPUT_KIND, normalizeUIBlocksToolInput, validateUIBlocksBundle } from "../src/index.js";

test("validateUIBlocksBundle accepts a valid multi-row bundle", () => {
  const parsed = validateUIBlocksBundle({
    title: "Client Activity",
    rows: [
      {
        blocks: [
          { kind: "kpi", id: "deals", span: 3, title: "Deals", value: "24" },
          { kind: "kpi", id: "volume", span: 3, title: "Volume", value: "$12.4M" },
          { kind: "kpi", id: "bank", span: 3, title: "Top Bank", value: "Hapoalim" },
          { kind: "kpi", id: "currency", span: 3, title: "Top Currency", value: "USD" }
        ]
      },
      {
        blocks: [
          {
            kind: "pie",
            id: "banks",
            span: 6,
            title: "Bank Concentration",
            data: [{ label: "Hapoalim", value: 45 }]
          },
          {
            kind: "table",
            id: "recent",
            span: 6,
            title: "Recent Deals",
            columns: ["deal", "date"],
            rows: [["1", "2026-03-10"]]
          }
        ]
      }
    ]
  });

  assert.equal(parsed.ok, true);
});

test("validateUIBlocksBundle rejects duplicate ids", () => {
  const parsed = validateUIBlocksBundle({
    rows: [
      {
        blocks: [
          { kind: "kpi", id: "deals", span: 6, title: "Deals", value: "24" },
          { kind: "note", id: "deals", span: 6, title: "Note", text: "Duplicate." }
        ]
      }
    ]
  });

  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.match(parsed.error, /Duplicate block id/);
  assert.equal(parsed.details.retryable, true);
});

test("normalizeUIBlocksToolInput returns the canonical output envelope", () => {
  const output = normalizeUIBlocksToolInput({
    rows: [
      {
        blocks: [{ kind: "note", id: "n1", span: 12, title: "Data quality", text: "Partial coverage." }]
      }
    ]
  });

  assert.equal(output.kind, UI_BLOCKS_OUTPUT_KIND);
  assert.equal(output.contract_version, "v1");
});
