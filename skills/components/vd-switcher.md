---
name: vd-switcher
export: VdSwitcher
docs: https://vd3.vanduo.dev/components/primitives.md
---

<!-- api:begin (generated — do not edit) -->
# VdSwitcher

`import { VdSwitcher } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `threshold` | `Threshold \| undefined` | No | Width below which children stack (maps to `data-threshold`). |
| `gap` | `Gap \| undefined` | No | Gap between items (maps to `data-gap`). |
| `as` | `keyof HTMLElementTagNameMap \| undefined` | No | — |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Layout primitive that arranges direct children horizontally and stacks them vertically when the switcher drops below `threshold` (`"fib-377"`, `"fib-610"` default, or `"fib-987"`).
- `gap` maps to `data-gap` using Fibonacci spacing tokens (`"fib-3"`, `"fib-5"` default, `"fib-8"`, `"fib-13"`, `"fib-21"`, `"fib-34"`) rather than arbitrary CSS lengths.
- Renders a `div.vd-switcher` by default; pass `as` (e.g. `"section"`, `"ul"`) for semantic HTML landmarks or lists.
- Pure CSS-driven layout with no JS listeners or SSR caveats.

## Minimal example

```vue
<script setup lang="ts">
import { VdSwitcher } from "@vanduo-oss/vd3";
</script>

<template>
  <VdSwitcher threshold="fib-610" gap="fib-8">
    <div class="vd-card">Left pane</div>
    <div class="vd-card">Right pane</div>
  </VdSwitcher>
</template>
```
