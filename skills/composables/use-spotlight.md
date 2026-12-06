---
name: use-spotlight
export: useSpotlight
docs: https://vd3.vanduo.dev/components/spotlight.md
---

<!-- api:begin (generated — do not edit) -->
# useSpotlight

Module: `src/composables/useSpotlight.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useSpotlight` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>, options?: UseSpotlightOptions \| undefined) => SpotlightApi` | Ports framework/js/components/spotlight.js — a guided feature-discovery tour. Scans `root` (including the root element itself) for `[data-vd-spotlight]` triggers whose attribute holds a JSON array of steps (`{ target, title?, description? }`, with `content` accepted as a `description` alias; entries without a usable target are dropped and malformed JSON logs a console error and stays inert). Clicking a trigger starts the tour: a body-appended `.vd-spotlight-overlay` (`aria-hidden`) catches clicks, a body-appended `.vd-spotlight-highlight` draws the box-shadow cutout over the active target (so dimming is not trapped inside transformed ancestors), and a `.vd-spotlight-tooltip` (`role="dialog"`, `aria-modal="true"`) renders each step's title/description (ids wired to `aria-labelledby` / `aria-describedby`), an "i / n" counter, and Back/Skip/Next/Done buttons. The step's target gains `.vd-spotlight-target` (semantic mark) and is scrolled into view; the highlight + tooltip track it through scroll/resize and a requestAnimationFrame settle window. Escape and overlay click stop the tour. Stopping removes all generated DOM and classes, restores focus to the trigger, and dispatches `spotlight:end` on `document` with `{ completedSteps, total, completed }`; every step dispatches `spotlight:step` with `{ index, step, total, data }`. Only one tour is active process-wide (vanilla singleton parity): `start()` while a tour is running stops the previous tour first. Unlike the old shim (which called `VanduoSpotlight.destroyAll()` on unmount), teardown removes only this instance's trigger listeners — plus the active tour when this instance started it. The returned controller (vd3 extension, ignorable) mirrors the vanilla programmatic API (`start` / `stop` / `next` / `prev`) plus `refresh()` for triggers added after mount. |

## Types

- `SpotlightStep`: `SpotlightStep`
- `SpotlightStartOptions`: `SpotlightStartOptions`
- `UseSpotlightOptions`: `UseSpotlightOptions`
- `SpotlightApi`: `SpotlightApi`
<!-- api:end -->

## Usage & gotchas

- **Process-wide singleton:** only one tour runs at a time (`start()` stops any active tour first); `onUnmounted` removes this instance's trigger listeners and stops the active tour only if this instance started it.
- Scans `root` (including `root.value` itself) on mount for `[data-vd-spotlight]` triggers carrying a JSON array of `{ target, title?, description?, content? }` steps (invalid JSON logs an error and stays inert), or use `start`, `stop`, `next`, `prev`, and `refresh()` from the returned `SpotlightApi`.
- Appends `.vd-spotlight-overlay`, `.vd-spotlight-highlight` (cutout on `document.body` so transformed ancestors do not clip the dimming shadow), and `.vd-spotlight-tooltip` (`role="dialog"`, `aria-modal="true"`), marks the target with `.vd-spotlight-target`, scrolls smoothly into view, and tracks geometry over `settleFrames` (`30` rAF frames) plus `scroll` / `resize`.
- Dispatches `spotlight:step` (`{ index, step, total, data }`) and `spotlight:end` (`{ completedSteps, total, completed }`) on `document`, restores focus to the trigger (or `document.activeElement`) on stop, and touches DOM APIs only in handlers/hooks (SSR-safe).

## Minimal example

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useSpotlight } from '@vanduo-oss/vd3';

const root = ref<HTMLElement | null>(null);
const spotlight = useSpotlight(root);

const launchTour = () =>
  spotlight.start([
    { target: '#step-search', title: 'Search', description: 'Find components quickly.' },
    { target: '#step-theme', title: 'Theme', description: 'Switch light or dark mode.' },
  ]);
</script>

<template>
  <div ref="root">
    <button type="button" class="vd-btn" @click="launchTour">Start tour</button>
    <input id="step-search" type="search" placeholder="Search..." />
    <button id="step-theme" type="button">Toggle theme</button>
  </div>
</template>
```
