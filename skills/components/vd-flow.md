---
name: vd-flow
export: VdFlow
docs: https://vd3.vanduo.dev/components/flow.md
---

<!-- api:begin (generated — do not edit) -->
# VdFlow

`import { VdFlow } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `number \| undefined` | No | — |
| `total` | `number` | Yes | — |
| `loop` | `boolean \| undefined` | No | — |
| `fade` | `boolean \| undefined` | No | — |
| `autoplay` | `boolean \| undefined` | No | — |
| `interval` | `number \| undefined` | No | — |
| `indicators` | `boolean \| undefined` | No | — |
| `controls` | `Controls \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `ariaLabel` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: number` |

## Slots

| Slot | Signature |
| --- | --- |
| `[`slide-${number}`]` | `((props: { index: number; }) => any) \| undefined` |

## Exposed

| Member | Signature | Description |
| --- | --- | --- |
| `go` | `(next: number) => void` | — |
| `prev` | `() => void` | — |
| `next` | `() => void` | — |
| `index` | `Ref<number, number>` | — |
<!-- api:end -->

## Usage & gotchas

- Slides are provided via 0-based named slots `#slide-0` through `#slide-${total - 1}` matching the required `total` prop; `modelValue` (default `0`) clamps to `[0, total - 1]` unless `loop` is `true`.
- When `autoplay` is `true` and `total > 1`, rotation pauses on hover/focusin, renders a WCAG 2.2.2 pause/play toggle (`.vd-flow-pause`), and disables itself automatically under `prefers-reduced-motion: reduce`.
- Keyboard `ArrowLeft`/`ArrowRight` on the `role="region"` root and horizontal pointer swipes (`> 50px`) work even when `controls="none"`; all controls and indicators are hidden when `total <= 1`.
- Template `ref` exposes `go`, `prev`, `next`, and `index`, and slide transitions are announced via a polite `aria-live` region.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdFlow } from "@vanduo-oss/vd3";

const slide = ref(0);
</script>

<template>
  <VdFlow
    v-model="slide"
    :total="3"
    loop
    indicators
    controls="overlay"
    aria-label="Product highlights"
  >
    <template #slide-0>
      <div class="vd-p-5">First slide</div>
    </template>
    <template #slide-1>
      <div class="vd-p-5">Second slide</div>
    </template>
    <template #slide-2>
      <div class="vd-p-5">Third slide</div>
    </template>
  </VdFlow>
</template>
```
