import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

export const DEFAULT_OUTPUT_DIR = "src/components/ui-blocks";
export const CONTRACT_PACKAGE_NAME = "@agents24/ui-blocks-contract";

type PackageJsonRecord = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  packageManager?: string;
};

export type InstallUIBlocksSourceOptions = {
  projectRoot: string;
  packageRoot: string;
  outputDir?: string;
  force?: boolean;
  dryRun?: boolean;
  skipInstall?: boolean;
  logger?: Pick<typeof console, "log" | "error">;
};

export type InstallUIBlocksSourceResult = {
  createdFiles: string[];
  outputDir: string;
};

function readJsonFile<T>(filename: string): T {
  return JSON.parse(readFileSync(filename, "utf8")) as T;
}

function readPackageJson(projectRoot: string): PackageJsonRecord {
  const filename = path.join(projectRoot, "package.json");
  if (!existsSync(filename)) {
    throw new Error(`No package.json found in ${projectRoot}.`);
  }
  return readJsonFile<PackageJsonRecord>(filename);
}

function hasDependency(pkg: PackageJsonRecord, name: string): boolean {
  return Boolean(pkg.dependencies?.[name] || pkg.devDependencies?.[name]);
}

function detectPackageManager(projectRoot: string, pkg: PackageJsonRecord): {
  command: string;
  addArgs: string[];
} {
  const packageManager = String(pkg.packageManager || "").trim();
  if (packageManager.startsWith("pnpm")) {
    return { command: "pnpm", addArgs: ["add"] };
  }
  if (packageManager.startsWith("yarn")) {
    return { command: "yarn", addArgs: ["add"] };
  }
  if (existsSync(path.join(projectRoot, "pnpm-lock.yaml"))) {
    return { command: "pnpm", addArgs: ["add"] };
  }
  if (existsSync(path.join(projectRoot, "yarn.lock"))) {
    return { command: "yarn", addArgs: ["add"] };
  }
  return { command: "npm", addArgs: ["install"] };
}

function ensureReactApp(projectRoot: string, pkg: PackageJsonRecord): void {
  if (!hasDependency(pkg, "react")) {
    throw new Error(
      `Expected a React app in ${projectRoot}. Add react before installing UI Blocks source.`,
    );
  }
}

function ensureContractDependency(
  projectRoot: string,
  pkg: PackageJsonRecord,
  skipInstall: boolean,
  logger: Pick<typeof console, "log" | "error">,
): void {
  if (hasDependency(pkg, CONTRACT_PACKAGE_NAME)) {
    return;
  }

  if (skipInstall) {
    throw new Error(
      `Missing ${CONTRACT_PACKAGE_NAME}. Install it first or rerun without --skip-install.`,
    );
  }

  const packageManager = detectPackageManager(projectRoot, pkg);
  logger.log(
    `Installing missing dependency ${CONTRACT_PACKAGE_NAME} with ${packageManager.command}...`,
  );
  execFileSync(
    packageManager.command,
    [...packageManager.addArgs, CONTRACT_PACKAGE_NAME],
    {
      cwd: projectRoot,
      stdio: "inherit",
    },
  );
}

function collectTemplateFiles(root: string, prefix = ""): string[] {
  const current = path.join(root, prefix);
  return readdirSync(current).flatMap((entry) => {
    const nextPrefix = path.join(prefix, entry);
    const nextAbsolute = path.join(root, nextPrefix);
    if (statSync(nextAbsolute).isDirectory()) {
      return collectTemplateFiles(root, nextPrefix);
    }
    return [nextPrefix];
  });
}

function resolvePackageRoot(fromFile: string): string {
  let current = path.dirname(fromFile);
  while (true) {
    if (existsSync(path.join(current, "package.json"))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) {
      throw new Error(`Could not resolve package root from ${fromFile}.`);
    }
    current = parent;
  }
}

export function installerPackageRoot(fromFile: string): string {
  return resolvePackageRoot(fromFile);
}

export function installUIBlocksSource(
  options: InstallUIBlocksSourceOptions,
): InstallUIBlocksSourceResult {
  const logger = options.logger || console;
  const projectRoot = path.resolve(options.projectRoot);
  const packageRoot = path.resolve(options.packageRoot);
  const outputDir = options.outputDir || DEFAULT_OUTPUT_DIR;
  const absoluteOutputDir = path.join(projectRoot, outputDir);
  const registryRoot = path.join(packageRoot, "registry", "default");

  if (!existsSync(registryRoot)) {
    throw new Error(`Missing UI Blocks registry at ${registryRoot}.`);
  }

  const packageJson = readPackageJson(projectRoot);
  ensureReactApp(projectRoot, packageJson);
  ensureContractDependency(projectRoot, packageJson, Boolean(options.skipInstall), logger);

  const templateFiles = collectTemplateFiles(registryRoot).sort();
  const destinationFiles = templateFiles.map((relativeFile) => ({
    source: path.join(registryRoot, relativeFile),
    relativeFile,
    destination: path.join(absoluteOutputDir, relativeFile),
  }));

  const collisions = destinationFiles
    .filter((item) => existsSync(item.destination))
    .map((item) => path.relative(projectRoot, item.destination));

  if (collisions.length > 0 && !options.force) {
    logger.error("UI Blocks installer refused to overwrite existing files:");
    for (const filename of collisions) {
      logger.error(`- ${filename}`);
    }
    throw new Error("Existing UI Blocks source files detected. Rerun with --force to overwrite.");
  }

  logger.log(`UI Blocks target: ${outputDir}`);
  logger.log("Files to write:");
  for (const item of destinationFiles) {
    logger.log(`- ${path.relative(projectRoot, item.destination)}`);
  }

  if (options.dryRun) {
    return {
      createdFiles: destinationFiles.map((item) => path.relative(projectRoot, item.destination)),
      outputDir,
    };
  }

  for (const item of destinationFiles) {
    mkdirSync(path.dirname(item.destination), { recursive: true });
    const content = readFileSync(item.source, "utf8");
    writeFileSync(item.destination, content, "utf8");
  }

  logger.log(`UI Blocks source installed to ${outputDir}.`);
  return {
    createdFiles: destinationFiles.map((item) => path.relative(projectRoot, item.destination)),
    outputDir,
  };
}
