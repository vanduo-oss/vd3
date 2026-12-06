---
name: use-waypoint
export: useWaypoint
docs: https://vd3.vanduo.dev/guides/vd3-ecosystem.md
---

<!-- api:begin (generated — do not edit) -->
# useWaypoint

Module: `src/composables/useWaypoint.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useWaypoint` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | Ports framework/js/components/waypoint.js — scans `root` for `[data-vd-waypoint-nav]` / `[data-vd-scrollspy-nav]` navs and highlights the link of the topmost visible section as the user scrolls (IntersectionObserver, topmost-wins, smooth-scroll on click, `waypoint:change` event). Two fixes-to-documented-intent vs the Vanilla JS: - The Vanilla observer always ran against the viewport and ignored the attribute value, so a nav pointed at an overflow container (the docs' sidebar demo) never updated. Here the attribute value is resolved to an element and used as the IntersectionObserver `root` — the documented behaviour ("selector for the scrollable container to observe") — so overflow-container scrollspy actually works. - The active link also receives `aria-current="true"`, which the docs accessibility notes promise but the Vanilla JS never set. |
<!-- api:end -->

## Usage & gotchas

- **Scroll root & offset attributes**: Scans `root.value` once on `onMounted` (no-op when `window` is undefined) for `[data-vd-waypoint-nav]` or `[data-vd-scrollspy-nav]`. Set the attribute value to a CSS selector (e.g. `#scroll-pane`) to observe an overflow container instead of the viewport (omit or use `"window"` for viewport). `data-vd-waypoint-offset` defaults to `"80"` (px).
- **Section resolution & topmost-wins**: Collects `a[href^="#"]` links inside each nav whose `#id` exists in `document`, marks each target with `data-vd-waypoint-section=""`, and observes them with `rootMargin: "-<offset>px 0px -40% 0px"` (`threshold: 0`), activating the first visible section in nav link order.
- **Classes, ARIA & event**: Updates `.is-active` and `aria-current="true"` on the active link, and dispatches `waypoint:change` (`detail: { activeId, link }`) on the nav element (not `bubbles: true`, so listen directly on the nav element).
- **Click scrolling & teardown**: Link clicks scroll the container (or `scrollIntoView` for window) using `"auto"` when `prefers-reduced-motion: reduce` matches or `"smooth"` otherwise. `onUnmounted` disconnects observers and removes link click listeners.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useWaypoint } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const activeId = ref("intro");

useWaypoint(root);

function onChange(e: Event) {
  activeId.value = (e as CustomEvent<{ activeId: string }>).detail.activeId;
}
</script>

<template>
  <div ref="root">
    <nav data-vd-waypoint-nav data-vd-waypoint-offset="80" @waypoint:change="onChange">
      <a href="#intro">Intro</a>
      <a href="#usage">Usage</a>
    </nav>
    <p>Active: {{ activeId }}</p>
    <section id="intro">Intro section</section>
    <section id="usage">Usage section</section>
  </div>
</template>
```
