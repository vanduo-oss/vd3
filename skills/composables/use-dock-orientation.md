---
name: use-dock-orientation
export: useDockOrientation
docs: https://vd3.vanduo.dev/components/dock.md
---

<!-- api:begin (generated — do not edit) -->
# useDockOrientation

Module: `src/composables/useDockOrientation.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `dockMorphCornerOf` | `(from: "left" \| "right" \| "bottom" \| "top", to: "left" \| "right" \| "bottom" \| "top") => DockCorner` | — |
| `dockOrientationOf` | `(placement: "left" \| "right" \| "bottom" \| "top") => DockOrientation` | — |
| `dockHorizontalOf` | `(placement: "left" \| "right" \| "bottom" \| "top") => "left" \| "right" \| "bottom" \| "top"` | — |
| `dockPlacementOf` | `(orientation: DockOrientation, from: "left" \| "right" \| "bottom" \| "top") => "left" \| "right" \| "bottom" \| "top"` | — |
| `useDockOrientation` | `(options?: UseDockOrientationOptions \| undefined) => { placement: Ref<"left" \| "right" \| "bottom" \| "top", "left" \| "right" \| "bottom" \| "top">; orientation: Ref<DockOrientation, DockOrientation>; visualPhase: Ref<DockVisualPhase, DockVisualPhase>; morphCorner: Ref<DockCorner \| null, DockCorner \| null>; isMorphing: Ref<boolean, boolean>; isNarrow: Ref<boolean, boolean>; dockClasses: ComputedRef<{ "is-horizontal": boolean; "is-square": boolean; "is-vertical": boolean; "is-morphing": boolean; }>; orientClass: ComputedRef<"vd-dock-orient-vertical" \| "vd-dock-orient-horizontal">; brandLabel: ComputedRef<"Use vertical dock" \| "Use horizontal dock">; brandPressed: ComputedRef<boolean>; canToggle: ComputedRef<boolean>; toggle: () => void; playTo: (target: DockOrientation) => void; playToPlacement: (target: "left" \| "right" \| "bottom" \| "top", options?: { interrupt?: boolean \| undefined; } \| undefined) => void; snapTo: (target: DockOrientation) => void; snapToPlacement: (target: "left" \| "right" \| "bottom" \| "top") => void; }` | — |
| `DOCK_PLACEMENTS` | `readonly ["bottom", "top", "left", "right"]` | — |
| `DOCK_PLACEMENT_PAIR` | `Record<"left" \| "right" \| "bottom" \| "top", "left" \| "right" \| "bottom" \| "top">` | — |
| `DOCK_MORPH_MS` | `{ readonly shrink: 377; readonly grow: 610; }` | — |
| `DOCK_NARROW_QUERY` | `"(max-width: 520px)"` | — |
| `DOCK_ORIENT_SUFFIX` | `"dock-orient"` | — |
| `DOCK_TINTS` | `readonly ["crimson", "red", "vermilion", "orange", "gold", "yellow", "green", "forest", "teal", "blue", "cobalt", "violet", "deep-purple", "pink"]` | — |
| `DOCK_TINT_MODES` | `readonly ["surface", "accent"]` | How `tint` is applied. `surface` paints the dock background from the hue; `accent` keeps the pill ink and leaves the hue to items / the brand slot. |
| `DOCK_GLASS_STEPS` | `readonly [1, 2, 3, 5, 8, 13, 21, 34]` | — |
| `DOCK_RADIUS_OPTIONS` | `readonly ["0.5", "0.75", "1", "1.25", "1.5", "2", "9999"]` | — |

## Types

- `DockOrientation`: `DockOrientation`
- `DockVisualPhase`: `DockVisualPhase`
- `DockPlacement`: `"left" \| "right" \| "bottom" \| "top"`
- `DockCorner`: `DockCorner`
- `DockTint`: `"crimson" \| "red" \| "vermilion" \| "orange" \| "gold" \| "yellow" \| "green" \| "forest" \| "teal" \| "blue" \| "cobalt" \| "violet" \| "deep-purple" \| "pink"`
- `DockTintMode`: `"surface" \| "accent"`
- `DockGlass`: `2 \| 8 \| 1 \| 3 \| 5 \| 13 \| 21 \| 34`
- `DockRadius`: `"0.5" \| "0.75" \| "1" \| "1.25" \| "1.5" \| "2" \| "9999"`
- `DockItemLayout`: `DockItemLayout`
- `UseDockOrientationOptions`: `UseDockOrientationOptions`
<!-- api:end -->

## Usage & gotchas

- SSR-safe: initializes from `options.initialPlacement` (or `"left"` when `initial === "vertical"`, else `"bottom"`), then reads `localStorage` and binds the `narrowQuery` (`"(max-width: 520px)"` default) `MediaQueryList` listener inside `onMounted`.
- Persistence is opt-in (`persist: true`); by default it stores the edge under `${getStoragePrefix()}dock-orient` unless `storageKey` is specified.
- On narrow viewports (`isNarrow.value === true`), `toggle()` is a no-op (`canToggle` is `false`) and visual placement collapses to the horizontal edge (`"top"` or `"bottom"`).
- `playTo` / `playToPlacement` / `toggle` transition through `visualPhase = "square"` for `DOCK_MORPH_MS.shrink` (`377ms`) then expand for `DOCK_MORPH_MS.grow` (`610ms`), or snap immediately when `prefers-reduced-motion: reduce` or `data-motion="off" | "reduce"` is set; `onUnmounted` clears morph timers and removes the media-query listener.

## Minimal example

```vue
<script setup lang="ts">
import { useDockOrientation } from "@vanduo-oss/vd3";

const {
  dockClasses,
  orientClass,
  brandLabel,
  brandPressed,
  canToggle,
  toggle,
} = useDockOrientation({ initialPlacement: "bottom", persist: true });
</script>

<template>
  <nav class="vd-dock" :class="[dockClasses, orientClass]">
    <button
      type="button"
      class="vd-dock-brand"
      :aria-label="brandLabel"
      :aria-pressed="brandPressed"
      :disabled="!canToggle"
      @click="toggle"
    >
      Dock
    </button>
  </nav>
</template>
```
