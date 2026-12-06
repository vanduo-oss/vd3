# Proposal: VdGoldenSection and VdGoldenBento

## Why

The Vanduo documentation homepage introduced wide `1 : 1.618` floating Seemore Glass sections layered over `.vd-surface-*` parallax backdrops, yet `@vanduo-oss/vd3` only shipped the raw `.vd-grid-golden` utility without a reusable layout recipe or component. Consumers asked for both a first-class recipe/component for the wide `row` stage AND a taller golden-rectangle / square `tile` option that composes into a Fibonacci-square spiral bento.

## What Changes

- **Additive minor feature bundled into unpublished `2.0.0`** (non-breaking; no impact on existing exports):
  - Add `css/components/golden-section.css` (imported in `css/vd3.css`) defining `.vd-golden-section*` (`row`, `tile`, `is-portrait`, `is-square`, `is-reversed`, `is-single`, backdrop, glass panel, copy/header/eyebrow/tag/title/lead/body/list/actions/aside) and `.vd-golden-bento` (`13x8` Fibonacci-square tiling supporting `1..6` children clockwise and counter-clockwise via `.is-ccw`).
  - Add `<VdGoldenSection>` (`src/components/VdGoldenSection.vue`) and `<VdGoldenBento>` (`src/components/VdGoldenBento.vue`) with exported TypeScript types (`GoldenSectionVariant`, `GoldenSectionOrientation`, `GoldenSectionAspect`, `GoldenSurfaceName`, `GoldenBentoDirection`).
  - Add copy-paste SFC recipes `recipes/golden-section-row.vue` and `recipes/golden-bento.vue`.
  - Add vitest unit specs (`tests/components/vd-golden-section.spec.ts`, `tests/components/vd-golden-bento.spec.ts`).
  - Adjust `scripts/check-size.mjs` budget only by the measured addition.

## Non-goals

- Breaking or replacing `.vd-grid-golden` / `.vd-row-golden` CSS utilities.
- Rebuilding `vd3-docs` pages inside this package change (docs consumption belongs to `vd3-docs`).
