---
name: vd-frame
export: VdFrame
docs: https://vd3.vanduo.dev/components/primitives.md
---

<!-- api:begin (generated — do not edit) -->
# VdFrame

`import { VdFrame } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `ratio` | `Ratio \| undefined` | No | Aspect ratio (maps to `data-ratio`). |
| `as` | `keyof HTMLElementTagNameMap \| undefined` | No | — |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Enforces an aspect ratio via `data-ratio` on `.vd-frame` (defaults to `"golden"` for 1.618:1 landscape); valid values are `"golden"`, `"golden-portrait"`, `"square"`, `"16-9"`, `"4-3"`, `"3-2"`, and `"21-9"`.
- Designed to wrap a single media element (`<img>`, `<video>`, or `<picture>`) so it fills and crops cleanly inside the frame; pass `as="figure"` for semantic figure containers.
- Purely a layout primitive — it provides no click-to-zoom or lightbox behavior (use `VdImageBox` when you need a lightbox).

## Minimal example

```vue
<script setup lang="ts">
import { VdFrame } from "@vanduo-oss/vd3";
</script>

<template>
  <VdFrame ratio="16-9" as="figure">
    <img src="/hero.jpg" alt="Product preview" />
  </VdFrame>
</template>
```
