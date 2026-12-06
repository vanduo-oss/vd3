---
name: use-navbar-glass-scroll
export: useNavbarGlassScroll
docs: https://vd3.vanduo.dev/components/navbar.md
---

<!-- api:begin (generated — do not edit) -->
# useNavbarGlassScroll

Module: `src/composables/useNavbarGlassScroll.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useNavbarGlassScroll` | `(navbarRef: Ref<HTMLElement \| null, HTMLElement \| null>) => Ref<boolean, boolean>` | Reproduces `framework/js/components/navbar.js` initScrollWatcher: toggles scroll-aware glass/transparent behaviour for a navbar element. Threshold: `data-scroll-threshold` attribute (px) or the navbar's own height. |
<!-- api:end -->

## Usage & gotchas

- Attaches a scroll listener only if `navbarRef.value` carries `.vd-navbar-glass` or `.vd-navbar-transparent`; without one of those classes, the returned `Ref<boolean>` remains `false`.
- Threshold comes from `data-scroll-threshold` (parsed integer px), falling back to `navbar.offsetHeight || 60` when omitted or non-numeric.
- Returns `Ref<boolean>` (`window.scrollY > threshold`, evaluated once on mount and on passive `scroll` events)—you must bind your scrolled class (e.g. `:class="{ 'is-scrolled': isScrolled }"`) in the template.
- SSR & teardown: `window` is accessed only in `onMounted` and the listener is removed on `onUnmounted`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useNavbarGlassScroll } from '@vanduo-oss/vd3';

const navbar = ref<HTMLElement | null>(null);
const isScrolled = useNavbarGlassScroll(navbar);
</script>

<template>
  <header
    ref="navbar"
    class="vd-navbar vd-navbar-glass"
    :class="{ 'is-scrolled': isScrolled }"
    data-scroll-threshold="80"
  >
    <a href="/" class="vd-navbar-brand">Vanduo</a>
  </header>
</template>
```
