---
name: use-draggable
export: useDraggable
docs: https://vd3.vanduo.dev/interactive/draggable.md
---

<!-- api:begin (generated — do not edit) -->
# useDraggable

Module: `src/composables/useDraggable.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useDraggable` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => DraggableApi` | Ports framework/js/components/draggable.js — scans `root` for `.vd-draggable` / `[data-draggable]` items, `.vd-draggable-container` (+ `-vertical`) sortable listboxes, and `.vd-drop-zone` targets, wiring the full HTML5-drag + touch experience: - **Items** get `draggable="true"`, `tabindex="0"`, `role="option"`, `aria-roledescription="draggable item"`, and `aria-grabbed`. `dragstart` applies `is-dragging` + `aria-grabbed="true"` and fires `draggable:start`; `drag` fires `draggable:drag`; `dragend` swaps in a transient `is-dropped` (removed after 300 ms), resets `aria-grabbed`, and fires `draggable:end`. Drop payload is `data-draggable`, falling back to trimmed text. - **Containers** become `role="listbox"` (default `aria-label`), auto-wire their `.vd-draggable-item` children, and live-reorder the dragged item on `dragover` by the sibling-midpoint rule (vertical compares Y, horizontal X), ignoring the (0,0) end-of-drag coordinates. - **Drop zones** become `role="region"` with `aria-dropeffect="move"` and a default `aria-label`; `dragenter` adds `is-drag-over`, `dragleave` clears it, and `drop` clears it and fires `draggable:drop` with the item data and drop position. - **Touch fallback**: `touchmove` past a 10px threshold mirrors dragstart (preventing scroll), moves the body-level `.vd-drag-feedback` ghost with the finger, live-toggles `is-drag-over` on the zone under the touch point, and `touchend` performs the drop/reorder + cleanup. - **Keyboard**: Enter/Space activates the item's click; ArrowUp/ArrowLeft and ArrowDown/ArrowRight move the item before/after its draggable sibling, keep focus, and fire `draggable:reorder` with the direction; Escape cancels an in-progress drag. The vanilla-only concerns (DOM auto-scan/`Vanduo.register`, the global instances registry, and `window.VanduoDraggable`) are dropped; state is closure-scoped to this composable and the feedback ghost is refcounted so it is removed once no instance remains. Returns a {@link DraggableApi} controller (vd3 extension — ignore it for shim-compatible usage). |

## Types

- `DraggablePosition`: `DraggablePosition` — Position of a pointer/drop in viewport coordinates.
- `DraggableApi`: `DraggableApi` — Optional controller returned by {@link useDraggable}. vd3 extension — the old shim returned `void`, so shim-compatible callers may ignore this.
<!-- api:end -->

## Usage & gotchas

- Scans `root` on mount (SSR-safe) for `.vd-draggable` / `[data-draggable]` items, `.vd-draggable-container` / `.vd-draggable-container-vertical` listboxes (auto-wiring `.vd-draggable-item` children), and `.vd-drop-zone` targets; call `refresh()` after dynamic `v-for` updates or use `makeDraggable()` / `removeDraggable()`.
- Wires HTML5 drag-and-drop, touch fallback (`10px` threshold with non-passive `touchmove`/`touchend` to prevent scrolling), and keyboard controls (`ArrowUp`/`ArrowLeft` and `ArrowDown`/`ArrowRight` reorder siblings and emit `draggable:reorder`; `Enter`/`Space` clicks; `Escape` cancels).
- Applies `is-dragging`, transient `is-dropped` (`300ms`), and `is-drag-over` classes plus ARIA (`role="option"`, `aria-grabbed`, `role="listbox"`, `role="region"`, `aria-dropeffect="move"`), and dispatches bubbling `draggable:start`, `draggable:drag`, `draggable:end`, and `draggable:drop` events (`data-draggable` payload falls back to trimmed `textContent`).
- Shares one refcounted `.vd-drag-feedback` ghost element on `document.body` across all mounted `useDraggable` instances; `onUnmounted` tears down listeners, clears timers, and removes the ghost when the last instance unmounts.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useDraggable } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const lastDropped = ref("");
useDraggable(root);

function onDrop(e: Event) {
  lastDropped.value = (e as CustomEvent<{ data?: string }>).detail.data ?? "";
}
</script>

<template>
  <div ref="root">
    <ul class="vd-draggable-container-vertical">
      <li class="vd-draggable-item" data-draggable="alpha">Alpha</li>
      <li class="vd-draggable-item" data-draggable="beta">Beta</li>
    </ul>
    <div class="vd-drop-zone" @draggable:drop="onDrop">
      Drop here (last: {{ lastDropped || "none" }})
    </div>
  </div>
</template>
```
