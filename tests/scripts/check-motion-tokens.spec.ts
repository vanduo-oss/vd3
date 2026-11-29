import { describe, expect, it } from "vitest";
// @ts-expect-error ESM script module without a sibling .d.ts declaration
import { findMotionViolations } from "../../scripts/check-motion-tokens.mjs";

describe("check-motion-tokens", () => {
  it("flags multi-line transition declarations with literal durations or delays", () => {
    const css = `
.demo {
  transition:
    opacity var(--vd-duration-144) ease 144ms,
    transform 0.25s ease;
}
`;
    const violations = findMotionViolations(css, "demo.css");
    expect(violations).toHaveLength(1);
    expect(violations[0].file).toBe("demo.css");
    expect(violations[0].line).toBe(3);
  });

  it("accepts Fibonacci CSS variables and var() fallbacks", () => {
    const css = `
.demo {
  transition:
    opacity var(--vd-duration-144, 144ms) var(--vd-ease-out),
    transform var(--vd-duration-233) var(--vd-ease-out) 0s;
}
`;
    expect(findMotionViolations(css, "demo.css")).toEqual([]);
  });
});
