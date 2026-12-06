#!/usr/bin/env node
/**
 * Spec drift guard for @vanduo-oss/vd3.
 *
 * Ensures openspec/specs/ stays aligned with built dist/index.d.ts exports,
 * contains zero retired v1 terms, and passes `openspec validate --specs --strict`
 * whenever the openspec CLI is installed on PATH.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import ts from "typescript";

const root = process.cwd();
const specsDir = resolve(root, "openspec", "specs");
const dtsPath = resolve(root, "dist", "index.d.ts");

if (!existsSync(dtsPath)) {
  throw new Error("dist/index.d.ts missing — run `pnpm run build` first.");
}

// 1. Forbidden retired v1 terms in active specs
const FORBIDDEN_PATTERNS = [
  { label: "phosphor", re: /\bphosphor\b/i },
  { label: "open-color", re: /\bopen[- ]color\b/i },
  { label: "--vd-oc-", re: /--vd-oc-/i },
  { label: "liquid-gradient", re: /\bliquid[- ]gradient\b/i },
  { label: "expanding-card", re: /\bexpanding[- ]cards?\b/i },
  { label: "THIRD-PARTY-LICENSES", re: /THIRD-PARTY-LICENSES/i },
  { label: "View Code", re: /"View Code"/ },
  { label: "./css/core", re: /\.\/css\/core\b/ },
  { label: "/css/core", re: /\/css\/core\b/ },
  { label: "icons/phosphor", re: /icons\/phosphor/i },
  { label: "vd3-core", re: /vd3-core/i },
];

const specFiles = readdirSync(specsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => ({
    domain: entry.name,
    path: join(specsDir, entry.name, "spec.md"),
  }))
  .filter((entry) => existsSync(entry.path));

const staleHits = [];
const allSpecs = new Map();
for (const { domain, path } of specFiles) {
  const text = readFileSync(path, "utf8");
  allSpecs.set(domain, text);
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    for (const { label, re } of FORBIDDEN_PATTERNS) {
      if (re.test(lines[i])) {
        staleHits.push(
          `openspec/specs/${domain}/spec.md:${i + 1} matches retired term "${label}"`,
        );
      }
    }
  }
}

if (staleHits.length) {
  throw new Error(
    `Spec drift guard found retired v1 terms:\n  ${staleHits.join("\n  ")}`,
  );
}

// 2. Inventory parity against dist/index.d.ts
const program = ts.createProgram([dtsPath], {
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  skipLibCheck: true,
});
const checker = program.getTypeChecker();
const entry = program.getSourceFile(dtsPath);
if (!entry) throw new Error("Unable to parse dist/index.d.ts");

const exportedNames = checker
  .getExportsOfModule(checker.getSymbolAtLocation(entry))
  .map((symbol) => symbol.name);

const componentText = [
  allSpecs.get("components") ?? "",
  allSpecs.get("data-table") ?? "",
  allSpecs.get("motion") ?? "",
].join("\n");

const composableText = [
  allSpecs.get("composables") ?? "",
  allSpecs.get("data-table") ?? "",
  allSpecs.get("theme-runtime") ?? "",
  allSpecs.get("motion") ?? "",
].join("\n");

const dtsSource = readFileSync(dtsPath, "utf8");
const componentExports = [
  ...new Set(
    [...dtsSource.matchAll(/export\s+\{\s*default\s+as\s+(Vd\w+)\s*\}/g)].map(
      (m) => m[1],
    ),
  ),
];

const missingComponents = componentExports.filter(
  (name) => !componentText.includes(name),
);

const composableModules = [
  ...new Set(
    [...dtsSource.matchAll(/composables\/(use\w+)/g)].map((m) => m[1]),
  ),
];
const missingComposables = composableModules.filter(
  (name) => !composableText.includes(name),
);

if (missingComponents.length || missingComposables.length) {
  const msgs = [];
  if (missingComponents.length) {
    msgs.push(
      `Missing Vd* components in openspec/specs/: ${missingComponents.join(", ")}`,
    );
  }
  if (missingComposables.length) {
    msgs.push(
      `Missing use* composable modules in openspec/specs/: ${missingComposables.join(", ")}`,
    );
  }
  throw new Error(msgs.join("\n"));
}

// 3. Run `openspec validate --specs --strict` when CLI is installed
const which = spawnSync("openspec", ["--version"], { encoding: "utf8" });
if (which.status === 0) {
  const res = spawnSync("openspec", ["validate", "--specs", "--strict"], {
    stdio: "inherit",
  });
  if (res.status !== 0) {
    throw new Error("openspec validate --specs --strict failed.");
  }
} else if (process.argv.includes("--require-cli")) {
  throw new Error("openspec CLI not found on PATH (--require-cli).");
} else {
  process.stdout.write(
    "Note: openspec CLI not on PATH; skipped CLI validation.\n",
  );
}

process.stdout.write(
  `✅ specs: ${specFiles.length} domains validated, ${componentExports.length} components & ${composableModules.length} composables in parity, 0 stale terms.\n`,
);
