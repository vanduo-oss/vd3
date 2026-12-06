import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

// Library artifacts, not a prediction of a consumer's tree-shaken application.
// Baseline for v2.0.0 (Fibonacci-only palette, zero bundled Phosphor fonts, plus
// new VdStepper/VdDatepicker/VdTimepicker/useSlider — CSS shrank well under budget).
// Raised for the 2026-12-06 AI chat family (VdChat*, VdMarkdown, useChat,
// useChatWindow): 12 components + 2 composables + safe markdown renderer.
const budgets = [
  ["vd3.min.css", 640000, 96000],
  ["index.js", 545000, 136000],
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
