import { UIBlocksBundleView } from "./components/ui-blocks";

export function App() {
  return (
    <UIBlocksBundleView
      bundle={{
        title: "x",
        rows: [
          {
            blocks: [
              { kind: "kpi", id: "a", span: 3, title: "A", value: "1" },
              { kind: "note", id: "b", span: 9, title: "B", text: "note" }
            ]
          }
        ]
      }}
    />
  );
}
