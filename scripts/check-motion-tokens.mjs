#!/usr/bin/env node
/**
 * check-motion-tokens.mjs
 * Guard script to enforce that CSS components and effects do not introduce
 * un-tokenized literal transition durations (e.g. `0.2s`, `150ms`).
 *
 * Durations should reference `--vd-duration-*` Fibonacci tokens.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const scanDirs = ["css/components", "css/effects"];
const exemptFiles = new Set([
  // Core definitions
  "motion.css",
  "tokens.css",
]);

// Matches `transition: ...;` or `transition-duration: ...;` declarations
// (including multi-line declarations).
const declarationRegex = /\b(?:transition|transition-duration)\s*:[^;{}]+;/gi;
const literalTimeRegex = /(?<!\w)(?!0s\b)(?!0ms\b)\d*\.?\d+m?s\b/i;

/**
 * Strip `var(...)` function calls (including nested parens) so fallback
 * durations inside `var(--vd-duration-144, 144ms)` are ignored while bare
 * literal durations/delays outside `var(...)` are caught.
 */
function stripVarCalls(value) {
  let out = "";
  let i = 0;
  while (i < value.length) {
    if (value.slice(i, i + 4).toLowerCase() === "var(") {
      let depth = 1;
      i += 4;
      while (i < value.length && depth > 0) {
        if (value[i] === "(") depth += 1;
        else if (value[i] === ")") depth -= 1;
        i += 1;
      }
      out += " ";
    } else {
      out += value[i];
      i += 1;
    }
  }
  return out;
}

/**
 * Scan CSS text and return any un-tokenized transition duration/delay literals.
 */
export function findMotionViolations(content, fileLabel = "<inline>") {
  // Replace comments with same-length whitespace (preserving newlines for line numbers)
  const withoutComments = content.replace(/\/\*[\s\S]*?\*\//g, (match) =>
    match.replace(/[^\n]/g, " "),
  );

  const violations = [];
  let match;
  declarationRegex.lastIndex = 0;
  while ((match = declarationRegex.exec(withoutComments)) !== null) {
    const rawDecl = match[0];
    const colonIdx = rawDecl.indexOf(":");
    const valuePart = rawDecl.slice(colonIdx + 1);
    const cleaned = stripVarCalls(valuePart);
    if (literalTimeRegex.test(cleaned)) {
      const line = withoutComments.slice(0, match.index).split("\n").length;
      violations.push({
        file: fileLabel,
        line,
        content: rawDecl.replace(/\s+/g, " ").trim(),
      });
    }
  }
  return violations;
}

const isCli =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCli) {
  const violations = [];

  for (const relDir of scanDirs) {
    const dirPath = path.join(rootDir, relDir);
    if (!fs.existsSync(dirPath)) continue;

    const files = fs.readdirSync(dirPath);
    for (const file of files) {
      if (!file.endsWith(".css") || exemptFiles.has(file)) continue;

      const filePath = path.join(dirPath, file);
      const content = fs.readFileSync(filePath, "utf-8");
      violations.push(...findMotionViolations(content, `${relDir}/${file}`));
    }
  }

  if (violations.length > 0) {
    console.error(
      `❌ check-motion-tokens: Found ${violations.length} un-tokenized transition duration(s):`,
    );
    for (const v of violations) {
      console.error(`  ${v.file}:${v.line} -> ${v.content}`);
    }
    console.error(
      "\nPlease use Fibonacci tokens (--vd-duration-89, --vd-duration-144, --vd-duration-233, etc.).",
    );
    process.exit(1);
  }

  console.log(
    "✅ check-motion-tokens: All transition durations use Fibonacci tokens.",
  );
}
