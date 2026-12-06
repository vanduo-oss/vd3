---
name: vd-dock
export: VdDock
docs: https://vd3.vanduo.dev/components/dock.md
---

<!-- api:begin (generated — do not edit) -->
# VdDock

`import { VdDock } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `orientation` | `DockOrientation \| undefined` | No | — |
| `placement` | `"left" \| "right" \| "bottom" \| "top" \| undefined` | No | — |
| `position` | `"fixed" \| "contained" \| undefined` | No | — |
| `dark` | `boolean \| undefined` | No | — |
| `tint` | `"" \| "crimson" \| "red" \| "vermilion" \| "orange" \| "gold" \| "yellow" \| "green" \| "forest" \| "teal" \| "blue" \| "cobalt" \| "violet" \| "deep-purple" \| "pink" \| undefined` | No | — |
| `tintMode` | `"surface" \| "accent" \| undefined` | No | `surface` tints the pill; `accent` keeps it ink and tints icons only. |
| `glass` | `2 \| 8 \| 1 \| 3 \| 5 \| 13 \| 21 \| 34 \| undefined` | No | — |
| `radius` | `string \| undefined` | No | — |
| `itemLayout` | `DockItemLayout \| undefined` | No | — |
| `brandCorner` | `"mirror" \| "consistent" \| undefined` | No | `mirror` flips the brand to the far corner. `consistent` keeps it left / bottom. |
| `brandSpin` | `boolean \| undefined` | No | Spin `.vd-dock-brand-spin` on hover, focus, and while the dock morphs. |
| `brandToggles` | `boolean \| undefined` | No | — |
| `cycle` | `"pair" \| "edges" \| undefined` | No | Default `pair` keeps bottom↔left / top↔right. `edges` walks all four. |
| `persist` | `boolean \| undefined` | No | — |
| `storageKey` | `string \| undefined` | No | — |
| `label` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `update:orientation` | `value: DockOrientation` |
| `update:placement` | `value: "left" \| "right" \| "bottom" \| "top"` |

## Slots

| Slot | Signature |
| --- | --- |
| `brand` | `(((props: {}) => any) & ((props: {}) => any)) \| undefined` |
| `default` | `((props: {}) => any) \| undefined` |
| `actions` | `((props: {}) => any) \| undefined` |

## Exposed

| Member | Signature | Description |
| --- | --- | --- |
| `placement` | `Ref<"left" \| "right" \| "bottom" \| "top", "left" \| "right" \| "bottom" \| "top">` | — |
| `orientation` | `Ref<DockOrientation, DockOrientation>` | — |
| `visualPhase` | `Ref<DockVisualPhase, DockVisualPhase>` | — |
| `morphCorner` | `Ref<DockCorner \| null, DockCorner \| null>` | — |
| `isMorphing` | `Ref<boolean, boolean>` | — |
| `toggle` | `() => void` | — |
| `playTo` | `(target: DockOrientation) => void` | — |
| `playToPlacement` | `(target: "left" \| "right" \| "bottom" \| "top", options?: { interrupt?: boolean \| undefined; } \| undefined) => void` | — |
| `snapTo` | `(target: DockOrientation) => void` | — |
| `snapToPlacement` | `(target: "left" \| "right" \| "bottom" \| "top") => void` | — |
<!-- api:end -->

## Usage & gotchas

- `placement` (`"bottom" | "top" | "left" | "right"`) is the source of truth over `orientation`; clicking the `#brand` button (when `brandToggles` is `true`, the default) morphs between edges according to `cycle` (`"pair"` keeps `bottom↔left`/`top↔right`; `"edges"` walks all four).
- On narrow viewports (`<= 520px`), toggling is disabled (`aria-disabled="true"` on `#brand`) and the dock locks to a horizontal edge; under reduced motion, edge transitions snap without the square morph phase.
- Use `position="contained"` instead of the default `"fixed"` when embedding inside a demo or scrollable section, and enable `persist` (optionally with `storageKey`) to save the chosen edge in `localStorage`.
- `tintMode="accent"` only applies when `tint` is non-empty, keeping the glass pill ink and tinting only icons/brand; invalid `glass`, `radius` (`"0.5"`–`"2"` or `"9999"`), or `tint` values silently fall back to defaults (`34`, `"1.25"`, `""`).

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdDock, VdDockItem, VdIcon } from "@vanduo-oss/vd3";

const placement = ref<"bottom" | "top" | "left" | "right">("bottom");
</script>

<template>
  <VdDock
    v-model:placement="placement"
    position="contained"
    item-layout="auto"
    tint="violet"
    brand-spin
  >
    <template #brand>
      <VdIcon name="compass" size="sm" />
    </template>
    <VdDockItem icon="house" label="Home" active />
    <VdDockItem icon="folder" label="Projects" />
    <template #actions>
      <VdDockItem icon="gear" label="Settings" />
    </template>
  </VdDock>
</template>
```
