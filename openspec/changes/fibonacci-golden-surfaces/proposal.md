# Fibonacci and golden-ratio surfaces

## Why

Decorative surfaces and Seemore Glass share a Fibonacci scale, but the surface intensity steps were approximate and the glass rim sheen was a flat top-to-bottom fade. The handover specifies φ-calibrated intensity, eight new backdrops, and three non-breaking glass upgrades so frost and backdrop share one light vector.

## What Changes

- Add golden-angle and focal tokens next to the existing φ tokens.
- Retune `.vd-surface-3` and `.vd-surface-8` to powers of φ, and add `.vd-surface-2` and `.vd-surface-13`.
- Add eight surface variants (four gradient, four inline-SVG) that mix the primary color in `oklab`.
- Rotate the glass sheen to `137.508deg` with 38.2% / 61.8% stops, and add `.vd-glass-caustic` and `.vd-glass-obsidian`.
- Export `useSurface` for optional focal drift and pointer parallax.

## Capabilities

### New Capabilities

- `composables`: `useSurface(root)` for `[data-surface-drift]` and `[data-surface-parallax]`.

### Modified Capabilities

- `css-distribution`: surface variants, φ intensity steps, glass sheen, caustic, and obsidian.

## Impact

- Public CSS classes and tokens. Existing glass step numbers (blur, tint, border) stay the same.
- New named export `useSurface` and type `UseSurfaceOptions`. Composable module count becomes 43.
- Docs pages `/effects/surfaces` and `/effects/glass` must show the new classes. No package version bump in this change.

## Non-goals

- No Theme Studio, dock overlay, or neutral-copy behavior changes.
- No automatic obsidian wash on every `[data-theme="dark"]` glass panel.
- No studio-only `.is-legacy-sheen` class.
- No new runtime dependencies. This is not a port of a `framework/js` file.
