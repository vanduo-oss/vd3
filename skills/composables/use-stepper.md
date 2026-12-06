---
name: use-stepper
export: useStepper
docs: https://vd3.vanduo.dev/components/stepper.md
---

<!-- api:begin (generated — do not edit) -->
# useStepper

Module: `src/composables/useStepper.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `computeStepperDelays` | `(prev: number, next: number, total: number) => StepperDelays` | Compute the per-item circle/rail transition delays for a step change from `prev` to `next` (zero-based, `total` items). `prev === next` yields all zeros (used for the silent initial paint). |
| `useStepper` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>, options?: UseStepperOptions \| undefined) => StepperApi` | Ports framework/js/components/stepper.js — scans `root` for `.vd-stepper` containers and manages step state. The active index is derived from the initial `.is-active` item; `setStep` marks earlier items `.is-completed`, the target `.is-active`, swaps circle content (check icon <-> step number, preserved error icon), applies the directional `--vd-stepper-circle-delay` / `--vd-stepper-rail-delay` choreography, and dispatches `stepper:change` with `{ current, previous, total }`. `.vd-stepper-clickable` steppers navigate on item click. Containers that also carry `.vd-stepper-animated` get the same staggered IntersectionObserver reveal as timeline (per-item `--vd-stepper-reveal-delay`, `.is-revealed` on intersect). The returned imperative API lets the page wire the docs `data-stepper-demo-control` Prev/Next buttons. |
| `STEPPER_STEP_SPAN_MS` | `160` | Milliseconds between two consecutive segments of a multi-step jump. |
| `STEPPER_RAIL_OFFSET_MS` | `80` | Rail starts this long after its departing circle begins. |
| `STEPPER_DEST_OFFSET_MS` | `60` | Destination circle lights this long after the last segment begins. |
| `STEPPER_MAX_DELAY_MS` | `610` | Cap so large jumps stay snappy (< 650ms). |

## Types

- `UseStepperOptions`: `UseStepperOptions`
- `StepperApi`: `StepperApi`
- `StepperDelays`: `StepperDelays` — Directional `circle -> rail -> circle` choreography delays (milliseconds) for a step change `prev -> next`. Forward jumps fill each rail segment as its departing circle completes; backward jumps retract rails in reverse so the destination circle lights up as the rail arrives back. Large jumps are capped so they stay snappy.
<!-- api:end -->

## Usage & gotchas

- Scans `root` on mount for `.vd-stepper` containers and `.vd-stepper-item` / `.vd-stepper-circle` elements; derives the initial index from `.is-active` (or `0`), renders the initial state silently without firing `stepper:change`, and preserves `.is-error` (plus custom error icon or `"warning"` icon) until that step is completed.
- `.vd-stepper-clickable` enables click and `Enter`/`Space` step selection; completed circles swap to the active icon pack's `"check"` icon via `resolveIcon` (`useIconPack`) with `.vd-stepper-pop`, while pending/active circles restore `data-step-number` or initial text/index.
- Applies directional `--vd-stepper-circle-delay` and `--vd-stepper-rail-delay` values (capped at `STEPPER_MAX_DELAY_MS = 610` ms) and dispatches bubbling `stepper:change` (`{ current, previous, total }`); `.vd-stepper-animated` staggers `--vd-stepper-reveal-delay` (`140` ms up to index `7`) and adds `.is-revealed` via `IntersectionObserver` (immediate under `prefers-reduced-motion: reduce` or missing `IntersectionObserver`).
- Drive steps imperatively with `{ next, prev, setStep }` keyed by the `.vd-stepper` DOM element; `onUnmounted` disconnects observers, removes listeners, and clears internal instances.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useStepper } from '@vanduo-oss/vd3';

const root = ref<HTMLElement | null>(null);
const stepperEl = ref<HTMLElement | null>(null);
const { prev, next } = useStepper(root);
</script>

<template>
  <div ref="root">
    <ol ref="stepperEl" class="vd-stepper vd-stepper-clickable">
      <li class="vd-stepper-item is-active"><span class="vd-stepper-circle">1</span>Account</li>
      <li class="vd-stepper-item"><span class="vd-stepper-circle">2</span>Profile</li>
      <li class="vd-stepper-item"><span class="vd-stepper-circle">3</span>Confirm</li>
    </ol>
    <button type="button" @click="prev(stepperEl)">Back</button>
    <button type="button" @click="next(stepperEl)">Next</button>
  </div>
</template>
```
