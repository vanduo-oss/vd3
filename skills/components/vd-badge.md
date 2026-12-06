---
name: vd-badge
export: VdBadge
docs: https://vd3.vanduo.dev/components/badge.md
---

<!-- api:begin (generated — do not edit) -->
# VdBadge

`import { VdBadge } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `variant` | `StatusVariant \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `pill` | `boolean \| undefined` | No | — |
| `outlined` | `boolean \| undefined` | No | — |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Renders an inline `<span class="vd-badge">` with `variant="primary"` and `size="md"` defaults; `"md"` omits any size modifier class, while `"sm"` and `"lg"` add `.vd-badge-sm` / `.vd-badge-lg`.
- Note the prop spelling is `outlined` (with a trailing `d`), unlike `VdButton` and `VdChip` which use `outline`.
- Uses `StatusVariant` (`"primary" | "secondary" | "success" | "warning" | "danger" | "info"` — use `"danger"`, not `"error"`), and `.vd-badge-outlined` uses theme-adaptive text/border tokens for dark-mode contrast.
- Combine `pill` and `outlined` freely for rounded status tags; use `VdChip` instead when you need clickable or dismissible tags.

## Minimal example

```vue
<script setup lang="ts">
import { VdBadge } from "@vanduo-oss/vd3";
</script>

<template>
  <VdBadge variant="success" pill>Active</VdBadge>
  <VdBadge variant="warning" outlined>Pending</VdBadge>
</template>
```
