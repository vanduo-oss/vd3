/**
 * Generated color partials — new to vd3 (not a core port): after a token
 * build, the two generated partials exist under css/core/generated/ where
 * css/vd3.css imports them, and they carry the [data-palette] runtime
 * switch blocks the theming contract depends on.
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const generatedDir = resolve(root, "css", "core", "generated");

const PARTIALS = ["colors-fib-base.css", "colors-palette.css"];

describe("generated color partials", () => {
  beforeAll(() => {
    execSync(`"${process.execPath}" scripts/build-tokens.mjs`, {
      cwd: root,
      stdio: "pipe",
    });
  });

  it("exist after a token build, non-empty", () => {
    for (const f of PARTIALS) {
      const p = resolve(generatedDir, f);
      expect(existsSync(p), `${f} missing`).toBe(true);
      expect(readFileSync(p, "utf8").length, `${f} empty`).toBeGreaterThan(0);
    }
  });

  it("are imported by the css entry at their generated/ paths", () => {
    const entry = readFileSync(resolve(root, "css/vd3.css"), "utf8");
    expect(entry).toContain(
      "@import url('core/generated/colors-fib-base.css');",
    );
    expect(entry).toContain(
      "@import url('core/generated/colors-palette.css');",
    );
  });

  it("contain the [data-palette=fibonacci] switch block and zero Open Color", () => {
    const palette = readFileSync(
      resolve(generatedDir, "colors-palette.css"),
      "utf8",
    );
    expect(palette).toContain('[data-palette="fibonacci"]');
    expect(palette).not.toContain('[data-palette="open-color"]');
    const fibBase = readFileSync(
      resolve(generatedDir, "colors-fib-base.css"),
      "utf8",
    );
    expect(fibBase).not.toMatch(/--vd-oc-/);
    expect(fibBase).toMatch(/--vd-fib-[a-z]+-\d:/);
  });
});

describe("built CSS bundle — glass noise filter", () => {
  // Regression guard: the glass effect embeds an inline SVG whose fractalNoise
  // is applied via an internal `filter="url(#n)"` fragment reference. lightningcss
  // used to rebase that fragment to `effects/%23n` (a bogus relative path),
  // silently breaking the noise. Assert the minified bundle keeps a valid
  // internal fragment ref and carries no rebased path artifact.
  let minified = "";
  beforeAll(() => {
    execSync(`"${process.execPath}" scripts/build-tokens.mjs`, {
      cwd: root,
      stdio: "pipe",
    });
    rmSync(resolve(root, "dist", "fonts"), { recursive: true, force: true });
    execSync(`"${process.execPath}" scripts/build-css.mjs`, {
      cwd: root,
      stdio: "pipe",
    });
    minified = readFileSync(resolve(root, "dist/vd3.min.css"), "utf8");
  });

  it("keeps a valid internal SVG filter fragment reference", () => {
    // %23 is the URL-encoded '#'; the fragment id is `n`.
    expect(minified).toContain("filter='url%28%23n%29'");
  });

  it("carries no lightningcss path-rebase artifact for the noise filter", () => {
    expect(minified).not.toContain("effects/%23");
    expect(minified).not.toContain("effects/#n");
  });

  // The class-coverage gate reads the built bundle, so a component can ship a
  // class whose selector only exists in the authored tree. These assert the
  // 1.7.0 additions actually survive bundling. Assertions are reduced to
  // booleans/short slices first — a bare toContain against the 580 KB bundle
  // dumps the whole thing into the failure output.
  const has = (needle: string): boolean => minified.includes(needle);

  it("bundles the swatches fan selectors", () => {
    for (const sel of [
      ".vd-theme-customizer-fan",
      ".tc-fan-item",
      ".tc-fan-label",
      ".tc-fan-swatch",
    ]) {
      expect(has(sel), `${sel} missing from bundle`).toBe(true);
    }
  });

  it("bundles the dock accent tint selector without !important", () => {
    expect(has(".vd-dock-tint-accent")).toBe(true);
    const accentRule = minified
      .split("}")
      .find((chunk) => chunk.includes(".vd-dock-tint-accent"));
    expect(accentRule).toBeDefined();
    expect(accentRule).not.toContain("!important");
  });

  it("ships inside the vd3 cascade layer so Tailwind utilities can win", () => {
    expect(has("@layer vd3{")).toBe(true);
    expect(has("[class*=vd-col-]")).toBe(true);
    expect(has("[class*=col-]")).toBe(false);
  });

  it("does not bundle self-hosted text fonts or third-party icon fonts", () => {
    expect(existsSync(resolve(root, "dist", "fonts"))).toBe(false);
    expect(existsSync(resolve(root, "dist", "icons", "phosphor"))).toBe(false);
    expect(existsSync(resolve(root, "dist", "vd3-core.min.css"))).toBe(false);
    for (const name of ["vd3.css", "vd3.min.css"]) {
      const css = readFileSync(resolve(root, "dist", name), "utf8");
      expect(css.includes("./fonts/"), `${name} references fonts/`).toBe(false);
      expect(css.includes("./icons/"), `${name} references icons/`).toBe(false);
    }
  });

  it("bundles the dock tooltip variant with all four arrows", () => {
    expect(has(".vd-tooltip-dock")).toBe(true);
    for (const placement of ["top", "bottom", "left", "right"]) {
      // The minifier drops the quotes around attribute values.
      const arrow = new RegExp(
        `\\.vd-tooltip-dock[^{}]*\\[data-placement=["']?${placement}["']?\\]`,
      );
      expect(arrow.test(minified), `${placement} arrow rule missing`).toBe(
        true,
      );
    }
  });
});
