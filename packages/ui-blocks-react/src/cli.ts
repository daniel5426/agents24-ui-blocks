#!/usr/bin/env node

import path from "node:path";

import { DEFAULT_OUTPUT_DIR, installUIBlocksSource, installerPackageRoot } from "./installer.js";

type ParsedArgs = {
  command: string | null;
  cwd: string;
  outDir: string;
  force: boolean;
  dryRun: boolean;
  skipInstall: boolean;
};

function parseArgs(argv: string[]): ParsedArgs {
  let command: string | null = null;
  let cwd = process.cwd();
  let outDir = DEFAULT_OUTPUT_DIR;
  let force = false;
  let dryRun = false;
  let skipInstall = false;

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (!command && !value.startsWith("-")) {
      command = value;
      continue;
    }
    if (value === "--cwd") {
      cwd = argv[index + 1] ? path.resolve(argv[index + 1]) : cwd;
      index += 1;
      continue;
    }
    if (value === "--out-dir") {
      outDir = argv[index + 1] || outDir;
      index += 1;
      continue;
    }
    if (value === "--force") {
      force = true;
      continue;
    }
    if (value === "--dry-run") {
      dryRun = true;
      continue;
    }
    if (value === "--skip-install") {
      skipInstall = true;
      continue;
    }
    if (value === "--help" || value === "-h") {
      command = "help";
    }
  }

  return { command, cwd, outDir, force, dryRun, skipInstall };
}

function printHelp(): void {
  console.log(`UI Blocks installer

Usage:
  npx @agents24/ui-blocks-react init [--cwd <dir>] [--out-dir <path>] [--force] [--dry-run] [--skip-install]

Defaults:
  --cwd      current working directory
  --out-dir  ${DEFAULT_OUTPUT_DIR}
`);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (!args.command || args.command === "help") {
    printHelp();
    if (!args.command) {
      process.exitCode = 1;
    }
    return;
  }

  if (args.command !== "init") {
    printHelp();
    process.exitCode = 1;
    return;
  }

  const packageRoot = installerPackageRoot(path.resolve(process.argv[1] || process.cwd()));
  installUIBlocksSource({
    projectRoot: args.cwd,
    packageRoot,
    outputDir: args.outDir,
    force: args.force,
    dryRun: args.dryRun,
    skipInstall: args.skipInstall,
  });
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
