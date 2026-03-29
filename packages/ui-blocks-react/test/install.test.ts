import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_OUTPUT_DIR,
  installUIBlocksSource,
} from "../src/installer.js";

const require = createRequire(import.meta.url);
const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tscEntrypoint = require.resolve("typescript/bin/tsc");

function createSandbox(): string {
  return mkdtempSync(path.join(packageRoot, ".tmp-install-"));
}

function seedReactPackage(projectRoot: string) {
  writeFileSync(
    path.join(projectRoot, "package.json"),
    JSON.stringify(
      {
        name: "ui-blocks-test-app",
        private: true,
        packageManager: "pnpm@10.18.3",
        dependencies: {
          react: "^19.2.0",
          recharts: "^2.15.4",
          "@agents24/ui-blocks-contract": "^0.1.0",
        },
      },
      null,
      2,
    ),
  );
  mkdirSync(path.join(projectRoot, "src"), { recursive: true });
}

test("installUIBlocksSource writes starter files and they typecheck in a sample app", () => {
  const sandbox = createSandbox();
  try {
    seedReactPackage(sandbox);

    const result = installUIBlocksSource({
      projectRoot: sandbox,
      packageRoot,
      skipInstall: true,
      logger: { log() {}, error() {} },
    });

    assert.ok(
      existsSync(path.join(sandbox, DEFAULT_OUTPUT_DIR, "ui-blocks-bundle-view.tsx")),
    );
    assert.ok(
      existsSync(path.join(sandbox, DEFAULT_OUTPUT_DIR, "blocks", "kpi-block.tsx")),
    );
    assert.match(result.createdFiles.join("\n"), /src\/components\/ui-blocks\/index\.ts/);

    writeFileSync(
      path.join(sandbox, "src", "app.tsx"),
      `import { UIBlocksBundleView } from "./components/ui-blocks";

export function App() {
  return (
    <UIBlocksBundleView
      bundle={{
        title: "Client Activity",
        rows: [
          {
            blocks: [
              { kind: "kpi", id: "deals", span: 3, title: "Deals", value: "24" },
              { kind: "note", id: "note", span: 9, title: "Data quality", text: "Partial data." }
            ]
          }
        ]
      }}
    />
  );
}
`,
    );

    writeFileSync(
      path.join(sandbox, "tsconfig.json"),
      JSON.stringify(
        {
          compilerOptions: {
            target: "ES2022",
            module: "ESNext",
            moduleResolution: "Bundler",
            jsx: "react-jsx",
            strict: true,
            esModuleInterop: true,
            skipLibCheck: true,
            lib: ["ES2022", "DOM"],
          },
          include: ["src/**/*.ts", "src/**/*.tsx"],
        },
        null,
        2,
      ),
    );

    execFileSync(process.execPath, [tscEntrypoint, "--noEmit", "--project", "tsconfig.json"], {
      cwd: sandbox,
      stdio: "pipe",
    });
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
});

test("installUIBlocksSource refuses to overwrite existing files without force", () => {
  const sandbox = createSandbox();
  try {
    seedReactPackage(sandbox);

    installUIBlocksSource({
      projectRoot: sandbox,
      packageRoot,
      skipInstall: true,
      logger: { log() {}, error() {} },
    });

    assert.throws(
      () =>
        installUIBlocksSource({
          projectRoot: sandbox,
          packageRoot,
          skipInstall: true,
          logger: { log() {}, error() {} },
        }),
      /Rerun with --force/,
    );
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
});
