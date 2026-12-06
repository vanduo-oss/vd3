import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");

describe("zero third-party licenses purity guard", () => {
  it("has no THIRD-PARTY-LICENSES, vendored icons, or vd3-core artifacts", () => {
    expect(existsSync(resolve(root, "THIRD-PARTY-LICENSES"))).toBe(false);
    expect(existsSync(resolve(root, "icons"))).toBe(false);
    expect(existsSync(resolve(root, "dist/icons/phosphor"))).toBe(false);
    expect(existsSync(resolve(root, "dist/vd3-core.css"))).toBe(false);
    expect(existsSync(resolve(root, "dist/vd3-core.min.css"))).toBe(false);
  });

  it("ships zero --vd-oc-* tokens in built CSS and tokens.json", () => {
    const css = readFileSync(resolve(root, "dist/vd3.min.css"), "utf8");
    const tokensJson = readFileSync(resolve(root, "dist/tokens.json"), "utf8");
    expect(css).not.toContain("--vd-oc-");
    expect(tokensJson).not.toContain("--vd-oc-");
    expect(css).not.toContain("Open Color");
    expect(css).not.toContain("codepen.io");
  });
});
