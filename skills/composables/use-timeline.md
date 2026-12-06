---
name: use-timeline
export: useTimeline
docs: https://vd3.vanduo.dev/components/timeline.md
---

<!-- api:begin (generated — do not edit) -->
# useTimeline

Module: `src/composables/useTimeline.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useTimeline` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>, options?: UseTimelineOptions \| undefined) => TimelineApi` | Ports framework/js/components/timeline.js — scans `root` (including the root element itself) for `.vd-timeline.vd-timeline-animated` containers and wires the staggered reveal: each `.vd-timeline-item` child gets a `--vd-timeline-reveal-delay` custom property (140 ms steps, index capped at 7) and gains `.is-revealed` when it intersects the viewport (rootMargin `0px 0px -10% 0px`, threshold 0.15, unobserved after reveal). When `prefers-reduced-motion: reduce` matches or IntersectionObserver is unavailable every item is revealed immediately instead. Containers that also carry `.vd-timeline-playback` start unrevealed and are stepped manually: `[data-vd-timeline-prev\|next\|play\|pause]` buttons in the container's parent (fallback `document.body`) reveal/unreveal the prefix boundary item, autoplay advances every 800 ms and auto-pauses at the end, and the buttons keep `disabled` / `aria-disabled` / `aria-pressed` state. Unlike the old shim (which called `VanduoTimeline.destroyAll()`), teardown removes only this instance's listeners, observers, and timers. The returned controller (vd3 extension, ignorable) mirrors the vanilla playback API plus `refresh()` for dynamically added containers. |

## Types

- `UseTimelineOptions`: `UseTimelineOptions`
- `TimelineApi`: `TimelineApi`
<!-- api:end -->

## Usage & gotchas

- **Required classes & stagger variables**: Scans `root.value` (including `root.value` itself) on `onMounted` for `.vd-timeline.vd-timeline-animated`. Direct `.vd-timeline-item` children receive `--vd-timeline-reveal-delay` (`Math.min(i, maxStaggerIndex) * staggerMs`, defaults `7` and `140` ms).
- **Observer vs. reduced motion**: By default, each item gains `.is-revealed` when intersecting (`rootMargin: "0px 0px -10% 0px"`, `threshold: 0.15`) and is unobserved afterward. If `prefers-reduced-motion: reduce` matches or `IntersectionObserver` is unavailable, all items reveal immediately.
- **Playback mode (`.vd-timeline-playback`)**: Strips `.is-revealed` at init and looks up `[data-vd-timeline-prev]`, `[data-vd-timeline-next]`, `[data-vd-timeline-play]`, and `[data-vd-timeline-pause]` inside `container.parentElement` (falling back to `document.body`). Autoplay steps every `playIntervalMs` (default `800` ms) and auto-pauses at the last item while keeping `disabled`, `aria-disabled`, and `aria-pressed` synced.
- **Dynamic timelines & teardown**: Call `refresh()` (SSR-guarded on `window`) after mounting new animated timelines. `onUnmounted` disconnects observers, pauses/clears timers, and removes playback button click listeners.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useTimeline } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const { stepNext, stepPrev, play, pause } = useTimeline(root, { staggerMs: 120 });
</script>

<template>
  <div ref="root">
    <div class="vd-timeline vd-timeline-animated vd-timeline-playback">
      <div class="vd-timeline-item">Step 1</div>
      <div class="vd-timeline-item">Step 2</div>
      <div class="vd-timeline-item">Step 3</div>
    </div>
    <button type="button" data-vd-timeline-prev @click="stepPrev">Prev</button>
    <button type="button" data-vd-timeline-next @click="stepNext">Next</button>
    <button type="button" data-vd-timeline-play @click="play">Play</button>
    <button type="button" data-vd-timeline-pause @click="pause">Pause</button>
  </div>
</template>
```
