---
name: use-surface
export: useSurface
docs: https://vd3.vanduo.dev/effects/surfaces.md
---

<!-- api:begin (generated — do not edit) -->
# useSurface

Module: `src/composables/useSurface.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useSurface` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>, options?: UseSurfaceOptions \| undefined) => void` | Progressive golden-ratio motion for `.vd-surface` elements. Observes `[data-surface-drift]` and `[data-surface-parallax]` under `root`, writing `--vd-surface-focal-*` along a 1 : φ Lissajous curve while the element is visible. Disabled when `prefers-reduced-motion: reduce` matches. Pointer parallax offsets by `nx * 8` percentage points (`nx` is −0.5…0.5). |

## Types

- `UseSurfaceOptions`: `UseSurfaceOptions`
<!-- api:end -->

## Usage & gotchas

- **Attribute contract & CSS variables**: Scans `root.value` (falling back to `document.documentElement` when `root.value` is `null`) once on `onMounted` for `[data-surface-drift]` and `[data-surface-parallax]`, updating `--vd-surface-focal-x`, `--vd-surface-focal-y`, `--vd-surface-focal-x-alt`, and `--vd-surface-focal-y-alt`.
- **Drift vs. pointer parallax**: `[data-surface-drift]` animates along a `1 : φ` Lissajous curve (`amplitude` default `5.5` percentage points, `speed` default `0.45` rad/s); `[data-surface-parallax]` adds pointer offsets (`nx * 8` percentage points) and resets them on `pointerleave`.
- **Visibility & reduced motion**: Only elements currently intersecting the viewport (`IntersectionObserver`, threshold `0.05`) are updated on each `requestAnimationFrame`. If `prefers-reduced-motion: reduce` matches at mount, setup exits early; if toggled on mid-run, focal variables reset to `61.8%` / `38.2%` and the loop stops.
- **SSR & teardown**: Exits safely on the server or when `IntersectionObserver` / `requestAnimationFrame` is unavailable. `onUnmounted` cancels the animation frame, disconnects the observer, and removes `pointermove`/`pointerleave` listeners.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useSurface } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useSurface(root, { amplitude: 6, speed: 0.4 });
</script>

<template>
  <section ref="root">
    <div class="vd-surface" data-surface-drift data-surface-parallax>
      Interactive ambient surface
    </div>
  </section>
</template>
```
