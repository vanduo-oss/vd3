import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

// Library artifacts, not a prediction of a consumer's tree-shaken application.
// Baseline after v1.9.3 hygiene fixes (VdTabs named slots, VdSidenav focus trap, scrollLock).
const budgets = [
  ["vd3.min.css", 670000, 104000],
  ["vd3-core.min.css", 535000, 79000],
  ["index.js", 365000, 89000],
];
for (const [name, rawLimit, gzipLimit] of budgets) {
  const bytes = readFileSync(new URL(`../dist/${name}`, import.meta.url));
  const compressed = gzipSync(bytes).length;
  if (bytes.length > rawLimit || compressed > gzipLimit) {
    throw new Error(
      `${name}: ${bytes.length}/${rawLimit} raw, ${compressed}/${gzipLimit} gzip bytes`,
    );
  }
  process.stdout.write(
    `${name}: ${bytes.length} raw, ${compressed} gzip bytes\n`,
  );
}
