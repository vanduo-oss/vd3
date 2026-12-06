---
name: use-glass
export: useGlass
docs: https://vd3.vanduo.dev/effects/glass.md
---

<!-- api:begin (generated — do not edit) -->
# useGlass

Module: `src/composables/useGlass.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useGlass` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | Reproduces `framework/js/components/glass.js`: scroll-aware glass activation. For each `[data-glass-scroll]` element, observes a sentinel (the `data-glass-sentinel` selector, else the previous sibling) and toggles `.is-glass-active` when that sentinel scrolls out of / back into view. |
<!-- api:end -->

## Usage & gotchas

- Scans `root` once inside `onMounted` for `[data-glass-scroll]` elements; guards against missing `IntersectionObserver` (SSR-safe).
- Resolves a sentinel per `[data-glass-scroll]` element via `document.querySelector(el.dataset.glassSentinel)` first, falling back to `el.previousElementSibling`; if neither exists, `.is-glass-active` is added immediately.
- Uses `IntersectionObserver` (`threshold: 0`, `rootMargin: "0px"`) to toggle `.is-glass-active` on when the sentinel scrolls out of view (`!entry.isIntersecting`) and off when it returns.
- `onUnmounted` disconnects all created `IntersectionObserver` instances; elements added after mount are not observed automatically.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useGlass } from "@vanduo-oss/vd3";

const page = ref<HTMLElement | null>(null);
useGlass(page);
</script>

<template>
  <div ref="page">
    <div id="hero-sentinel" style="height: 1px" />
    <header class="vd-glass" data-glass-scroll data-glass-sentinel="#hero-sentinel">
      Sticky Glass Header
    </header>
  </div>
</template>
```
