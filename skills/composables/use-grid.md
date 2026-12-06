---
name: use-grid
export: useGrid
docs: https://vd3.vanduo.dev/core/grid-system.md
---

<!-- api:begin (generated — do not edit) -->
# useGrid

Module: `src/composables/useGrid.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useGrid` | `(container: Ref<HTMLElement \| null, HTMLElement \| null>, options?: UseGridOptions \| undefined) => UseGridController` | — |
| `setGridSystem` | `(mode: GridMode) => void` | Set the document-level grid system default by stamping `data-grid="fibonacci"` on `<html>` (or removing the attribute for `"standard"`). Client-guarded and intentionally NOT persisted — mirror the theme layer's `data-theme`, but as a bootstrap decision rather than a stored user preference. The backing `[data-grid="fibonacci"]` CSS applies the Fibonacci template to `.vd-row`s outside an explicit `.vd-grid-standard` container (closest container wins). |

## Types

- `GridMode`: `GridMode` — Grid layout mode: the 12-column default or the Fibonacci proportions.
- `UseGridOptions`: `UseGridOptions`
- `UseGridController`: `UseGridController`
<!-- api:end -->

## Usage & gotchas

- `useGrid(container, options?)` initializes in `onMounted` (SSR-safe): sets `role="region"`, resolves initial mode from `options.mode` or `container`'s `data-layout-mode` (default `"standard"`), toggles `vd-grid-standard` / `vd-grid-fibonacci`, syncs `data-layout-mode` and `aria-label` (`"Grid layout: <mode> mode"`), and emits bubbling `grid:modechange` (`{ container, mode }`).
- Only when `:has()` is unsupported (`CSS.supports("selector(:has(*))")` is false), applies inline `grid-template-columns` Fibonacci proportions (`1fr`, `1fr 1.618fr`, `2fr 3fr 5fr`, `1fr 2fr 3fr 5fr`, or `repeat(n, 1fr)`) to `.vd-row, .row` by direct `[class*="vd-col-"], [class*="col-"]` count, clearing them in `"standard"` mode.
- `setMode()` and `toggle()` no-op if `container.value` is null; `onUnmounted` removes `vd-grid-standard`, `vd-grid-fibonacci`, `aria-label`, and inline fallback styles on the mounted container.
- `setGridSystem(mode)` sets or removes `data-grid="fibonacci"` on `document.documentElement` as a non-persisted app-level default (SSR-guarded).

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useGrid } from "@vanduo-oss/vd3";

const gridEl = ref<HTMLElement | null>(null);
const { mode, toggle } = useGrid(gridEl, { mode: "standard" });
</script>

<template>
  <button type="button" :aria-pressed="mode === 'fibonacci'" @click="toggle">
    Grid: {{ mode }}
  </button>
  <div ref="gridEl" class="vd-container">
    <div class="vd-row">
      <div class="vd-col-4">Sidebar</div>
      <div class="vd-col-8">Main</div>
    </div>
  </div>
</template>
```
