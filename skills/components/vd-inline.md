---
name: vd-inline
export: VdInline
docs: https://vd3.vanduo.dev/components/primitives.md
---

<!-- api:begin (generated — do not edit) -->
# VdInline

`import { VdInline } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `gap` | `Space \| undefined` | No | Fibonacci gap between wrapped inline items (maps to `data-gap`). |
| `as` | `keyof HTMLElementTagNameMap \| undefined` | No | — |
| `align` | `Align \| undefined` | No | Cross-axis alignment (maps to `data-align`). |
| `justify` | `Justify \| undefined` | No | Main-axis distribution (maps to `data-justify`). |
| `wrap` | `"nowrap" \| undefined` | No | Disable wrapping (maps to `data-wrap="nowrap"`). |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Flex-wrap inline layout primitive using Fibonacci spacing tokens (`data-gap`, default `"fib-5"`), cross-axis `align`, and main-axis `justify` — ideal for button rows, chip groups, and tag lists.
- Pass `wrap="nowrap"` to keep items on a single line (often paired with `align="center"` for toolbars or icon-and-label pairs).
- Set `as="ul"` (or `"nav"` / `"span"`) to preserve semantic HTML when laying out lists or inline controls without extra wrapper elements.

## Minimal example

```vue
<script setup lang="ts">
import { VdChip, VdInline } from "@vanduo-oss/vd3";
</script>

<template>
  <VdInline gap="fib-8" align="center">
    <VdChip>Vue 3</VdChip>
    <VdChip>TypeScript</VdChip>
    <VdChip>Design System</VdChip>
  </VdInline>
</template>
```
