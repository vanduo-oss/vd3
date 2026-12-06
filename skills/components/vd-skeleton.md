---
name: vd-skeleton
export: VdSkeleton
docs: https://vd3.vanduo.dev/components/skeleton.md
---

<!-- api:begin (generated — do not edit) -->
# VdSkeleton

`import { VdSkeleton } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `shape` | `Shape \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `width` | `string \| undefined` | No | — |
| `lines` | `number \| undefined` | No | — |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Always sets `aria-hidden="true"` because skeleton blocks are decorative placeholders; pair with a live status region or `aria-busy` on the parent container when announcing loading state to assistive tech.
- `shape="text"` (default) switches to a `.vd-skeleton-lines` stack when `lines > 1`, adding `.vd-skeleton-text-short` to the last line—note that `size` and `width` are not applied when `lines > 1`.
- `width` only sets an inline `style` on single-line `shape="text"` and `shape="rect"`; `circle`, `button`, and `card` are sized strictly via `size` (`"sm" | "md" | "lg" | "xl"`).
- `shape="card"` renders a composite `.vd-skeleton-card` with a header block and three body text bars (without `.vd-skeleton` on the outer wrapper).

## Minimal example

```vue
<script setup lang="ts">
import { VdSkeleton, VdStack } from "@vanduo-oss/vd3";
</script>

<template>
  <VdStack gap="fib-8">
    <VdSkeleton shape="circle" size="lg" />
    <VdSkeleton shape="text" :lines="3" />
    <VdSkeleton shape="rect" size="lg" width="240px" />
  </VdStack>
</template>
```
