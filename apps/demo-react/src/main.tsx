import React from "react";
import ReactDOM from "react-dom/client";

import { UIBlocksBundleView } from "@agents24/ui-blocks-react";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Missing root element.");
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <main className="mx-auto max-w-5xl px-6 py-10">
      <UIBlocksBundleView
        bundle={{
          title: "Client Activity",
          subtitle: "Starter demo bundle",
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
                  data: [
                    { label: "Hapoalim", value: 45 },
                    { label: "Discount", value: 30 },
                    { label: "Leumi", value: 25 }
                  ]
                },
                {
                  kind: "table",
                  id: "recent",
                  span: 6,
                  title: "Recent Deals",
                  columns: ["deal", "date", "bank"],
                  rows: [
                    ["1", "2026-03-10", "Hapoalim"],
                    ["2", "2026-03-09", "Discount"]
                  ]
                }
              ]
            }
          ]
        }}
      />
    </main>
  </React.StrictMode>
);

