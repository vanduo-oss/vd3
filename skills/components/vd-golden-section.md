---
name: vd-golden-section
export: VdGoldenSection
docs: https://vd3.vanduo.dev/core/golden-sections.md
---

<!-- api:begin (generated — do not edit) -->
# VdGoldenSection

`import { VdGoldenSection } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `variant` | `GoldenSectionVariant \| undefined` | No | — |
| `reversed` | `boolean \| undefined` | No | — |
| `orientation` | `GoldenSectionOrientation \| undefined` | No | — |
| `aspect` | `GoldenSectionAspect \| undefined` | No | — |
| `surface` | `GoldenSurfaceName \| undefined` | No | — |
| `surfaceStep` | `8 \| 3 \| 5 \| undefined` | No | — |
| `glassStep` | `8 \| 3 \| 5 \| undefined` | No | — |
| `parallax` | `boolean \| undefined` | No | — |
| `eyebrow` | `string \| undefined` | No | — |
| `title` | `string \| undefined` | No | — |
| `tag` | `string \| undefined` | No | — |
| `as` | `keyof HTMLElementTagNameMap \| undefined` | No | — |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `aside` | `(((props: {}) => any) & ((props: {}) => any)) \| undefined` |
| `eyebrow` | `((props: {}) => any) \| undefined` |
| `title` | `((props: {}) => any) \| undefined` |
| `lead` | `((props: {}) => any) \| undefined` |
| `default` | `((props: {}) => any) \| undefined` |
| `actions` | `((props: {}) => any) \| undefined` |

## Exported Types

- `GoldenSectionVariant`: `GoldenSectionVariant`
- `GoldenSectionOrientation`: `GoldenSectionOrientation`
- `GoldenSectionAspect`: `GoldenSectionAspect`
- `GoldenSurfaceName`: `GoldenSurfaceName`
- `VdGoldenSectionProps`: `VdGoldenSectionProps`
<!-- api:end -->

## Usage & gotchas

- `variant="row"` renders a 1:1.618 split when `#aside` is provided (`is-single` otherwise, and `reversed` moves `#aside` before the copy panel); `variant="tile"` is a compact card for `VdGoldenBento` and ignores `#aside`.
- In `variant="tile"`, `aspect="square"` overrides `orientation="portrait"` (`is-portrait` only applies when `aspect` is `"golden"`).
- `surface` (default `"grid"`) applies `.vd-surface` + `surfaceStep` (`3 | 5 | 8`) and enables scroll parallax via `useParallax` when `parallax` is `true` (automatically skipped under `prefers-reduced-motion: reduce`); pass `surface="none"` to omit both the backdrop and parallax.
- `title`/`#title` renders as `<h3>` and wires `aria-labelledby` automatically when `as === "section"` (the default), so place it beneath an `<h1>`/`<h2>` in the page outline.

## Minimal example

```vue
<script setup lang="ts">
import { VdButton, VdGoldenSection } from "@vanduo-oss/vd3";
</script>

<template>
  <VdGoldenSection
    eyebrow="01 · Architecture"
    title="Fibonacci Spine"
    surface="phi-radial"
  >
    <template #lead>Golden-ratio layout with adaptive glass panels.</template>
    <p>Pair copy on the left with a visual showcase in the aside slot.</p>
    <template #actions>
      <VdButton>Explore</VdButton>
    </template>
    <template #aside>
      <img src="/preview.png" alt="Fibonacci grid preview" />
    </template>
  </VdGoldenSection>
</template>
```
