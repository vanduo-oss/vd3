---
name: vd-slider
export: VdSlider
docs: https://vd3.vanduo.dev/components/slider.md
---

<!-- api:begin (generated — do not edit) -->
# VdSlider

`import { VdSlider } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `number \| [number, number]` | Yes | — |
| `min` | `number \| undefined` | No | — |
| `max` | `number \| undefined` | No | — |
| `step` | `number \| undefined` | No | — |
| `range` | `boolean \| undefined` | No | — |
| `size` | `SliderSize \| undefined` | No | — |
| `variant` | `SliderVariant \| undefined` | No | — |
| `label` | `string \| undefined` | No | — |
| `ariaLabel` | `string \| undefined` | No | — |
| `showValue` | `boolean \| undefined` | No | — |
| `tooltip` | `boolean \| "always" \| undefined` | No | — |
| `ticks` | `boolean \| readonly number[] \| undefined` | No | — |
| `formatValue` | `((value: number) => string) \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |
| `name` | `string \| undefined` | No | — |
| `id` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: number \| [number, number]` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Enters dual-thumb range mode automatically when `modelValue` is a `[number, number]` tuple or `range` is `true` (if `range` is `true` with a number `modelValue`, it initializes `[value, max]`; reversed tuples normalize to `[low, high]`, and each thumb is fenced by the other).
- Single-thumb mode links `<label :for>` to `id || name || useId()`; range mode renders two `<input type="range">` elements (`${fieldId}-min` and `${fieldId}-max`), links `<label :for>` to `-min`, and labels them `"<label> low"` / `"<label> high"` via `ariaLabel || label`.
- `ticks="true"` generates evenly spaced ticks only when `(max - min) / step <= 20` (otherwise renders none—pass an explicit `number[]` for wider ranges), and tick text labels are hidden when more than `11` ticks are rendered.
- `tooltip="true"` renders `.vd-slider-tooltip` for hover/focus reveal while `tooltip="always"` adds `.is-visible`; both `showValue` and tooltips format numbers with `formatValue`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdSlider } from "@vanduo-oss/vd3";

const priceRange = ref<[number, number]>([100, 350]);
</script>

<template>
  <VdSlider
    v-model="priceRange"
    label="Price range"
    :min="0"
    :max="500"
    :step="50"
    :ticks="[0, 100, 250, 500]"
    :format-value="(v) => `$${v}`"
    show-value
    tooltip="always"
  />
</template>
```
