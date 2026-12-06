---
name: use-ripple
export: useRipple
docs: https://vd3.vanduo.dev/components/ripple.md
---

<!-- api:begin (generated — do not edit) -->
# useRipple

Module: `src/composables/useRipple.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useRipple` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | Ports framework/js/components/ripple.js — wires every `.vd-ripple` / `[data-vd-ripple]` element under `root` (including the root element itself when it matches, mirroring the framework's `Vanduo.queryAll`) with `mousedown` and passive `touchstart` handlers that append a `.vd-ripple-wave` span sized to `max(width, height)` of the element and positioned so the wave centers on the pointer (element center when pointer coordinates are unavailable). Each wave removes itself on `animationend`; the expand animation itself lives in the ripple CSS. Unmount removes this instance's handlers and any lingering `.vd-ripple-wave` elements — other instances' wiring is untouched. Extensions over the vanilla shim: - `data-vd-ripple-color` sets a custom `--vd-ripple-color` on the wave. - `data-vd-ripple-centered` centers the wave on the element (ignores pointer). - Touch/mouse deduplication prevents double ripples on touch devices. - `aria-hidden="true"` on waves so screen readers skip them. - Respects `prefers-reduced-motion: reduce` (no waves spawned). |
<!-- api:end -->

## Usage & gotchas

- Scans `root` (and `root.value` itself if it matches) on mount for `.vd-ripple, [data-vd-ripple]`, appending `<span class="vd-ripple-wave" aria-hidden="true">` on pointer down and removing each wave on `animationend`.
- Supports `data-vd-ripple-color` (sets `--vd-ripple-color` on the wave) and `data-vd-ripple-centered` (ignores pointer coordinates); skips spawning waves when `prefers-reduced-motion: reduce` matches.
- Deduplicates `mousedown` within `500` ms of a passive `touchstart` to prevent double ripples on touch devices, and relies on component CSS for `position: relative`, `overflow: hidden`, and the `.vd-ripple-wave` expand animation.
- SSR & teardown: guards `typeof window === "undefined"` in `onMounted`; `onUnmounted` removes this instance's listeners and removes any lingering `.vd-ripple-wave` elements.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useRipple } from '@vanduo-oss/vd3';

const root = ref<HTMLElement | null>(null);
useRipple(root);
</script>

<template>
  <div ref="root">
    <button
      type="button"
      class="vd-btn vd-ripple"
      data-vd-ripple-color="rgba(255, 255, 255, 0.35)"
    >
      Click me
    </button>
  </div>
</template>
```
