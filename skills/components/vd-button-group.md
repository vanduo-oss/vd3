---
name: vd-button-group
export: VdButtonGroup
docs: https://vd3.vanduo.dev/components/button-groups.md
---

<!-- api:begin (generated — do not edit) -->
# VdButtonGroup

`import { VdButtonGroup } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `size` | `"sm" \| "md" \| "lg" \| undefined` | No | — |
| `vertical` | `boolean \| undefined` | No | — |
| `fullWidth` | `boolean \| undefined` | No | — |
| `toolbar` | `boolean \| undefined` | No | Roving-focus toolbar: single tab stop + arrow/Home/End navigation. |
| `ariaLabel` | `string \| undefined` | No | — |
| `modelValue` | `string \| number \| undefined` | No | Segmented single-select mode; valued child buttons participate. |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: string \| number` |

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |

## Exported Types

- `ButtonGroupContext`: `ButtonGroupContext`
- `BUTTON_GROUP_KEY`: `any`
- `VdButtonGroupProps`: `VdButtonGroupProps`
<!-- api:end -->

## Usage & gotchas

- Supports two opt-in modes on top of visual grouping (`role="group"`): set `toolbar` for `role="toolbar"` with roving `tabindex` (single tab stop, ArrowLeft/Right or ArrowUp/Down when `vertical`, plus Home/End wrapping across enabled buttons), or bind `v-model` (`modelValue`) for segmented single-select.
- In segmented mode (`modelValue !== undefined`), child `VdButton`s with a `value` prop inject `BUTTON_GROUP_KEY` to sync `.is-active` and `aria-pressed`; valueless child `VdButton`s opt out, and clicking the already-selected value does not re-emit `update:modelValue`.
- `aria-orientation="vertical"` is added only when both `toolbar` and `vertical` are `true`; always pass a meaningful `ariaLabel` for toolbar or segmented groups.
- `size` applies `.vd-btn-group-<size>` to the container, while individual child `VdButton`s still control their own `variant` and `outline` props.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdButton, VdButtonGroup } from "@vanduo-oss/vd3";

const range = ref("week");
</script>

<template>
  <VdButtonGroup v-model="range" toolbar aria-label="Time range">
    <VdButton value="day" variant="neutral">Day</VdButton>
    <VdButton value="week" variant="neutral">Week</VdButton>
    <VdButton value="month" variant="neutral">Month</VdButton>
  </VdButtonGroup>
</template>
```
