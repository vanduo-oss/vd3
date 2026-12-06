---
name: vd-icon
export: VdIcon
docs: https://vd3.vanduo.dev/core/icons.md
---

<!-- api:begin (generated — do not edit) -->
# VdIcon

`import { VdIcon } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | `string` | Yes | — |
| `filled` | `boolean \| undefined` | No | — |
| `bold` | `boolean \| undefined` | No | — |
| `size` | `"sm" \| "md" \| "lg" \| undefined` | No | — |
| `pack` | `string \| undefined` | No | Optional pack key override (useful for icon-pack previews). |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Always renders `aria-hidden="true"` — icons are strictly decorative, so put `aria-label` or visually hidden text on the parent button/link when using an icon without visible text.
- Resolves `name` via `useIconPack` (defaulting to the zero-dependency built-in `"vanduo"` SVG pack) and accepts `pack` to preview/force another registered pack key; custom packs fall back to built-in SVG if they return `null`.
- `filled` switches to a solid fill (`fill="currentColor"`, `stroke="none"` in the built-in pack) and `bold` increases stroke weight (from `1.75` to `2.25` in the built-in pack).
- `size` maps to text utility classes (`"sm"` → `vd-text-base`, `"md"` → `vd-text-xl`, `"lg"` → `vd-text-2xl`), inheriting `currentColor` from the surrounding element.

## Minimal example

```vue
<script setup lang="ts">
import { VdButton, VdIcon } from "@vanduo-oss/vd3";
</script>

<template>
  <VdButton icon aria-label="Search">
    <VdIcon name="search" bold />
  </VdButton>
  <VdIcon name="heart" filled size="lg" />
</template>
```
