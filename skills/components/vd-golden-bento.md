---
name: vd-golden-bento
export: VdGoldenBento
docs: https://vd3.vanduo.dev/core/golden-sections.md
---

<!-- api:begin (generated — do not edit) -->
# VdGoldenBento

`import { VdGoldenBento } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `direction` | `GoldenBentoDirection \| undefined` | No | — |
| `as` | `keyof HTMLElementTagNameMap \| undefined` | No | — |
| `label` | `string \| undefined` | No | — |
| `count` | `number \| undefined` | No | — |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |

## Exported Types

- `GoldenBentoDirection`: `GoldenBentoDirection`
- `VdGoldenBentoProps`: `VdGoldenBentoProps`
<!-- api:end -->

## Usage & gotchas

- Automatically computes `data-count` from direct non-comment, non-whitespace VNodes in the default slot (including flattening `v-for` fragments); pass `:count` explicitly if conditional or wrapper nodes make the inferred tile count inaccurate.
- Pair with `<VdGoldenSection variant="tile">` children for Fibonacci-proportioned bento grids; set `direction="ccw"` to mirror the spiral layout counter-clockwise (`.is-ccw`).
- Set `label` to apply `aria-label` to the container, especially when using `as="section"` so the landmark has an accessible name.

## Minimal example

```vue
<script setup lang="ts">
import { VdGoldenBento, VdGoldenSection } from "@vanduo-oss/vd3";

const tiles = [
  { title: "Tokens", summary: "Fibonacci scale and golden proportions." },
  { title: "Glass", summary: "Adaptive frosted surface panels." },
  { title: "Motion", summary: "Reduced-motion safe scroll parallax." },
];
</script>

<template>
  <VdGoldenBento as="section" label="Core pillars">
    <VdGoldenSection
      v-for="tile in tiles"
      :key="tile.title"
      variant="tile"
      :title="tile.title"
    >
      <p>{{ tile.summary }}</p>
    </VdGoldenSection>
  </VdGoldenBento>
</template>
```
