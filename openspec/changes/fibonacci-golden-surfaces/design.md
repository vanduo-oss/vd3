# Fibonacci and golden-ratio surfaces — Design

## Token conflicts

Shipped intensity was `.vd-surface-3` `0.72` / `0.85` and `.vd-surface-8` `1.28` / `1.18`. The handover replaces those with φ powers (`0.618` / `0.786` and `1.272` / `1.272`) and adds steps 2 and 13. That is the intended calibration, so the handover wins.

`prefers-contrast: more` on `.vd-surface` moves from `1.35` to `1.382` so the boosted contrast matches the φ^1 contrast step.

## Adaptive glass

The studio stylesheet hardcodes a dark marine wash (`#0b131e`) on `.vd-glass-adaptive`. The shipped modifier is theme-aware (`--vd-glass-bg-light`, `--vd-bg-primary`). This change keeps those tokens, switches the mix to `oklab`, uses the golden-angle axis, and adopts the handover stop weights (22% primary, 36% background). A hardcoded dark wash would flatten light-mode adaptive panels.

## Obsidian is opt-in

`.vd-glass-obsidian` is a modifier for dark surfaces. It is not applied to every `[data-theme="dark"] .vd-glass` element, so navbar, modal, and studio glass keep their current washes.

## Overflow and container queries

Surfaces and glass keep `overflow: hidden`. The handover specifies that, and `overflow: clip` would disable sticky descendants. `overflow-clip-margin` is not widely available, so it is not used. Intensity stays on class selectors. Container style queries are newly available and are not used for a core material step.

## Primary mixes

New surface and caustic mixes use `color-mix(in oklab, …)`. They do not use `oklch` mixes with neutrals.

## useSurface

Y frequency is `1 / φ` (`PHI_INV = 1 / 1.6180339887`), matching the handover's `0.6180339887` within `1e-10`. Pointer offset is `nx * 8` where `nx` is `-0.5…0.5` (peak ±4 percentage points), which is the code in the handover. The prose "±8%" names that multiplier. Listeners and the intersection observer are removed on unmount. Missing `matchMedia`, `IntersectionObserver`, or `requestAnimationFrame` skips the enhancement.
