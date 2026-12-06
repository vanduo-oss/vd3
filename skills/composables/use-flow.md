---
name: use-flow
export: useFlow
docs: https://vd3.vanduo.dev/components/flow.md
---

<!-- api:begin (generated — do not edit) -->
# useFlow

Module: `src/composables/useFlow.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useFlow` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => FlowApi` | Ports framework/js/components/flow.js — scans `root` for `.vd-flow` / `.vd-carousel` carousels and wires slide transitions (track transform, or `is-active` fading on `.vd-flow-fade`), `.vd-flow-prev` / `.vd-flow-next` controls, indicator dots, ArrowLeft/ArrowRight keyboard on the focusable container, pointer/touch swipe (50px threshold, `is-dragging` class), and autoplay (`data-vd-autoplay`, period from `data-vd-interval`, default 5000ms) pausing on mouseenter/focusin and resuming on mouseleave/focusout. Looping follows `data-vd-loop` (default true: modulo wrap; `"false"`: clamp). Carousel ARIA (`role="region"`, `aria-roledescription="carousel"`, per-slide group roles with "Slide i of n" labels, `aria-hidden` bookkeeping) and a visually-hidden `aria-live="polite"` region announce changes; every navigation dispatches `flow:change` with `{ current, previous, total }`. Indicator bridge (kept from the old shim): bare `<button>`s inside `.vd-flow-indicators` are upgraded with `.vd-flow-indicator` so they render as dots and become interactive; indicators get `role="tab"`, `aria-selected`, `aria-current`, and generated labels. Control and indicator clicks are delegated on the container, so v-for re-renders don't strand listeners. Returns a `FlowApi` controller (vd3 extension — ignore it for shim-compatible usage). |

## Types

- `FlowApi`: `FlowApi`
<!-- api:end -->

## Usage & gotchas

- Scans `root` on mount (SSR-safe) for `.vd-flow` / `.vd-carousel` elements containing `.vd-flow-track` and `.vd-flow-slide` children; call `refresh()` from the returned `FlowApi` if slides are added or removed dynamically (control and indicator clicks are delegated on the container).
- Configure behavior with classes and attributes: `.vd-flow-fade` toggles `.is-active` instead of `translateX(-i * 100%)`, `data-vd-loop="false"` clamps instead of wrapping, and `data-vd-autoplay` (any value except `"false"`) enables autoplay (`data-vd-interval`, default `5000ms`), pausing on hover/focus and disabled under `(prefers-reduced-motion: reduce)`.
- Empty or bare-chevron (`‹`/`›`) `.vd-flow-prev` / `.vd-flow-next` buttons are populated with builtin chevron SVGs, bare `<button>`s inside `.vd-flow-indicators` are upgraded with `.vd-flow-indicator` (`role="tab"`), and autoplay adds a `.vd-flow-pause` toggle if absent.
- Dispatches `flow:change` (`{ current, previous, total }`, non-bubbling) on the carousel element on init and every slide transition; `onUnmounted` clears autoplay intervals, detaches listeners, and removes injected `.sr-only` live-region and pause nodes.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useFlow } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const carousel = ref<HTMLElement | null>(null);
const { next } = useFlow(root);
</script>

<template>
  <div ref="root">
    <div ref="carousel" class="vd-flow" data-vd-autoplay data-vd-interval="4000">
      <div class="vd-flow-track">
        <div class="vd-flow-slide">Slide 1</div>
        <div class="vd-flow-slide">Slide 2</div>
        <div class="vd-flow-slide">Slide 3</div>
      </div>
      <button type="button" class="vd-flow-prev" aria-label="Previous slide" />
      <button type="button" class="vd-flow-next" aria-label="Next slide" />
      <div class="vd-flow-indicators">
        <button type="button" />
        <button type="button" />
        <button type="button" />
      </div>
    </div>
    <button type="button" @click="next(carousel)">Advance</button>
  </div>
</template>
```
