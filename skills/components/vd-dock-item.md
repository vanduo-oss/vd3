---
name: vd-dock-item
export: VdDockItem
docs: https://vd3.vanduo.dev/components/dock.md
---

<!-- api:begin (generated — do not edit) -->
# VdDockItem

`import { VdDockItem } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `icon` | `string \| undefined` | No | — |
| `label` | `string` | Yes | — |
| `active` | `boolean \| undefined` | No | — |
| `activeIconFill` | `boolean \| undefined` | No | Fill the Phosphor glyph while the item is active. |
| `tooltip` | `string \| boolean \| undefined` | No | Dock tooltip. `true` uses the label. A string overrides it. When omitted inside an `item-layout="auto"` vertical dock, the label is used. |
| `badge` | `string \| number \| undefined` | No | — |
| `href` | `string \| undefined` | No | — |
| `as` | `string \| undefined` | No | — |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Designed for `VdDock`'s default slot (`VD_DOCK_KEY` injection), automatically deriving tooltip placement away from the dock's active edge (`bottom` → `"top"`, `left` → `"right"`, etc.).
- Inside a vertical `VdDock` (`placement="left" | "right"`) with `item-layout="auto"`, omitting `tooltip` automatically shows `label` as the dock tooltip; pass `:tooltip="false"` to suppress it or a string to override it.
- Renders an `<a>` when `href` uses a safe protocol (`http:`, `https:`, `mailto:`, `tel:`, or relative paths) and falls back to `<button type="button">` for empty or unsafe URLs (`javascript:`); pass `as` (e.g. `"RouterLink"`) to override the element.
- `active` adds `.is-active`, `aria-current="page"`, and fills the Phosphor icon when `activeIconFill` is `true` (default).

## Minimal example

```vue
<script setup lang="ts">
import { VdDock, VdDockItem } from "@vanduo-oss/vd3";
</script>

<template>
  <VdDock position="contained" item-layout="auto">
    <VdDockItem icon="house" label="Home" href="/" active />
    <VdDockItem icon="bell" label="Inbox" :badge="3" tooltip="Notifications" />
    <VdDockItem icon="gear" label="Settings" href="/settings" />
  </VdDock>
</template>
```
