---
name: use-slider
export: useSlider
docs: https://vd3.vanduo.dev/components/slider.md
---

<!-- api:begin (generated — do not edit) -->
# useSlider

Module: `src/composables/useSlider.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `syncSliderElement` | `(el: HTMLInputElement) => void` | Sync `--vd-slider-progress` on a single range input from its current value. Safe to call repeatedly (idempotent for a given value). |
| `useSlider` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => { refresh: () => void; }` | Scan `root` for `input[type="range"].vd-slider` elements and keep each one's `--vd-slider-progress` in sync: once on wiring, then on every `input` / `change` event. `refresh()` re-scans (newly mounted or re-parented sliders get wired; already-wired ones are just re-synced, never double-listened). All listeners are removed on unmount. |
<!-- api:end -->

## Usage & gotchas

- Scans `root` on mount for `input[type="range"].vd-slider` elements and keeps `--vd-slider-progress` synced (`"0%"`–`"100%"`, defaulting `min=0`, `max=100`, empty value to midpoint) on `input` and `change`.
- Programmatic `v-model` / `.value` updates do not fire native `input` or `change` events—call `refresh()` (or `syncSliderElement(el)`) after programmatic value changes or when new sliders mount dynamically (`WeakSet` tracking prevents duplicate listeners).
- SSR & teardown: `refresh()` guards `typeof document === "undefined"`, and `onUnmounted` removes all `input` / `change` listeners.

## Minimal example

```vue
<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { useSlider } from '@vanduo-oss/vd3';

const root = ref<HTMLElement | null>(null);
const volume = ref(40);
const { refresh } = useSlider(root);

watch(volume, () => nextTick(() => refresh()));
</script>

<template>
  <div ref="root">
    <input v-model.number="volume" type="range" min="0" max="100" class="vd-slider" />
  </div>
</template>
```
