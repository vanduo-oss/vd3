---
name: use-sidenav
export: useSidenav
docs: https://vd3.vanduo.dev/components/sidenav.md
---

<!-- api:begin (generated — do not edit) -->
# useSidenav

Module: `src/composables/useSidenav.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useSidenav` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | Reproduces the open/close behavior of `framework/js/components/sidenav.js` for `.vd-sidenav` and `.vd-offcanvas` drawers: `[data-sidenav-toggle="#id"]` triggers, a body-level overlay, close button, overlay-click (unless `data-backdrop="static"`), Escape (unless `data-keyboard="false"`), body scroll-lock, `data-vd-position` direction class, and `sidenav:open` / `sidenav:close` events. Each trigger gets `aria-controls` plus an `aria-expanded` that tracks every open/close path. The Vanilla portal-to-body + push/fixed/resize handling is omitted: the demo drawers are `position: fixed`, so they overlay the viewport without moving in the DOM, which keeps this from fighting Vue's ownership of the elements. |
<!-- api:end -->

## Usage & gotchas

- Scans `root` on mount for `.vd-sidenav, .vd-offcanvas` drawers and `[data-sidenav-toggle="#id"]` buttons, adding `vd-sidenav-<pos>` / `vd-offcanvas-<pos>` from `data-vd-position`, setting default `role="navigation"` / `"dialog"`, and syncing `aria-controls`, `aria-expanded`, and `aria-hidden`.
- Appends a `.vd-sidenav-overlay` to `document.body` per drawer (suppressed for `.vd-sidenav-fixed` / `.vd-offcanvas-fixed`), toggles `.is-open` / `.is-visible` plus body scroll lock (`lockBodySidenavClass` / `unlockBodySidenavClass`), and dispatches bubbling `sidenav:open` / `sidenav:close` events.
- Closes on `.vd-sidenav-close` / `.vd-offcanvas-close` click, overlay click (unless `data-backdrop="static"`), and `Escape` (unless `data-keyboard="false"`).
- Layout, SSR & teardown: drawers stay in place in Vue's DOM (expected to be `position: fixed` via CSS, not portaled); DOM setup runs only in `onMounted`, and `onUnmounted` removes all listeners, body-appended overlays, and any held scroll locks.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useSidenav } from '@vanduo-oss/vd3';

const root = ref<HTMLElement | null>(null);
useSidenav(root);
</script>

<template>
  <div ref="root">
    <button type="button" class="vd-btn" data-sidenav-toggle="#nav-drawer">
      Menu
    </button>
    <aside id="nav-drawer" class="vd-sidenav" data-vd-position="left">
      <button type="button" class="vd-sidenav-close" aria-label="Close">×</button>
      <nav>Drawer links</nav>
    </aside>
  </div>
</template>
```
