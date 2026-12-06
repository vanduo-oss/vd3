/**
 * vd3 CSS build
 *
 * Bundles css/vd3.css (inlining @imports in order, rewriting asset url()s
 * for the dist layout) and emits via lightningcss:
 *   dist/vd3.css / dist/vd3.min.css   full bundle (+ .map)
 *
 * Text fonts and third-party icon fonts are not bundled; built-in chrome
 * icons use inline SVGs and consumers can plug in any icon pack adapter.
 *
 * Runs after build-tokens.mjs (the entry imports css/core/generated/*) and
 * before `vite build`. Deterministic: no timestamp/commit in banner.
 */
import { transform } from "lightningcss";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const distDir = resolve(rootDir, "dist");

const pkg = JSON.parse(readFileSync(resolve(rootDir, "package.json"), "utf8"));

const getBanner = (mode) => `/*! @vanduo-oss/vd3 v${pkg.version} | ${mode} */`;

/**
 * Re-emit unprefixed `backdrop-filter` alongside each `-webkit-backdrop-filter`
 * *declaration* LightningCSS left behind. Terminates on `;` or `}` (never
 * crossing braces and skipping `@supports (-webkit-backdrop-filter: ...)`
 * condition parentheses).
 */
function restoreUnprefixedBackdropFilter(css) {
  return css.replace(
    /-webkit-backdrop-filter\s*:\s*([^;{}]+?)\s*([;}])/g,
    (match, value, terminator) => {
      const trimmed = value.trim();
      const opens = (trimmed.match(/\(/g) || []).length;
      const closes = (trimmed.match(/\)/g) || []).length;
      if (opens !== closes) return match;
      return `-webkit-backdrop-filter:${trimmed};backdrop-filter:${trimmed}${terminator}`;
    },
  );
}

/**
 * Read CSS file and resolve @import statements.
 * Rewrites url() references in imported files to be relative to the entry
 * CSS directory so that asset paths survive inlining.
 */
function resolveCSSImports(filePath, basePath, entryDir) {
  if (!entryDir) entryDir = basePath;
  let css = readFileSync(filePath, "utf8");

  if (basePath !== entryDir) {
    const imports = [];
    css = css.replace(/@import\s+url\([^)]+\);?/g, (m) => {
      imports.push(m);
      return `__IMPORT_PLACEHOLDER_${imports.length - 1}__`;
    });

    css = css.replace(
      /url\(\s*['"]?(?!data:|https?:|#)([^'")\s]+)['"]?\s*\)/g,
      (match, urlPath) => {
        const absoluteUrl = resolve(basePath, urlPath);
        const newPath = relative(entryDir, absoluteUrl);
        return `url('${newPath}')`;
      },
    );

    css = css.replace(
      /__IMPORT_PLACEHOLDER_(\d+)__/g,
      (_, i) => imports[parseInt(i)],
    );
  }

  const importRegex = /@import\s+url\(['"']?([^'")\s]+)['"']?\);?/g;
  let match;

  while ((match = importRegex.exec(css)) !== null) {
    const importPath = match[1];
    const fullPath = resolve(basePath, importPath);

    if (existsSync(fullPath)) {
      const importedCSS = resolveCSSImports(
        fullPath,
        dirname(fullPath),
        entryDir,
      );
      css = css.replace(match[0], importedCSS);
    } else {
      throw new Error(`CSS import not found: ${importPath} (from ${filePath})`);
    }
  }

  return css;
}

function buildCSS(isMinify, banner) {
  const inputPath = resolve(rootDir, "css/vd3.css");
  const outName = isMinify ? "vd3.min.css" : "vd3.css";
  const outputPath = resolve(distDir, outName);

  try {
    let bundledCSS = resolveCSSImports(
      inputPath,
      dirname(inputPath),
      dirname(inputPath),
    );

    // One cascade layer keeps Vanduo's unprefixed helpers and element resets
    // from beating Tailwind / Nuxt UI utilities.
    bundledCSS = `@layer vd3 {\n${bundledCSS}\n}\n`;

    const { code, map } = transform({
      filename: "vd3.css",
      code: Buffer.from(bundledCSS),
      minify: isMinify,
      sourceMap: true,
    });

    const rawCSS = code.toString();
    const transformedCSS = restoreUnprefixedBackdropFilter(rawCSS);

    const finalCSS = banner + "\n" + transformedCSS;
    writeFileSync(outputPath, finalCSS);
    if (map) {
      writeFileSync(outputPath + ".map", map);
    }

    const sizeKB = (finalCSS.length / 1024).toFixed(1);
    console.log(`  ${outName} (${sizeKB} KB)`);
  } catch (error) {
    console.error("CSS build failed:", error.message);
    if (error.loc) {
      console.error(`  at line ${error.loc.line}, column ${error.loc.column}`);
    }
    process.exit(1);
  }
}

console.log(`vd3 CSS build (v${pkg.version})`);
mkdirSync(distDir, { recursive: true });

for (const mode of ["development", "production"]) {
  const isMinify = mode === "production";
  const banner = getBanner(mode);
  console.log(`Building ${mode} CSS...`);
  buildCSS(isMinify, banner);
}

console.log("CSS build complete.");
