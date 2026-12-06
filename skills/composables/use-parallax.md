---
name: use-parallax
export: useParallax
docs: https://vd3.vanduo.dev/effects/parallax.md
---

<!-- api:begin (generated — do not edit) -->
# useParallax

Module: `src/composables/useParallax.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useParallax` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | Reproduces `framework/js/components/parallax.js`: layers inside a `.vd-parallax` container translate at speed-scaled rates on a rAF-throttled scroll listener. Container speed comes from `.vd-parallax-slow\|medium\|fast` (0.5 / 1 / 1.5); per-layer rate from `data-parallax-speed`. Disabled entirely under prefers-reduced-motion. |
<!-- api:end -->

## Usage & gotchas

- Scans `root` on mount for `.vd-parallax` containers and their `.vd-parallax-layer` / `.vd-parallax-bg` children; container speed comes from `.vd-parallax-slow` (`0.5`), `.vd-parallax-fast` (`1.5`), or default (`1`), multiplied by per-layer `data-parallax-speed` (or `data-speed`, default `1`).
- Translates via `translateY(...)` by default or `translateX(...)` when the container has `.vd-parallax-horizontal`, throttled on a passive `window` scroll listener via `requestAnimationFrame`.
- Completely disabled (no listener attached and no transforms written) if `(prefers-reduced-motion: reduce)` matches on mount.
- SSR & teardown: guards `typeof window === "undefined"` in `onMounted`, and on `onUnmounted` removes the scroll listener and clears `style.transform` on all tracked layers.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useParallax } from '@vanduo-oss/vd3';

const root = ref<HTMLElement | null>(null);
useParallax(root);
</script>

<template>
  <div ref="root">
    <section class="vd-parallax vd-parallax-slow">
      <div class="vd-parallax-bg" data-parallax-speed="0.4" />
      <div class="vd-parallax-layer" data-parallax-speed="1.2">
        <h2>Depth layer</h2>
      </div>
    </section>
  </div>
</template>
```
