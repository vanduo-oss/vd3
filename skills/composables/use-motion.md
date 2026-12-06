---
name: use-motion
export: useMotion
docs: https://vd3.vanduo.dev/core/motion.md
---

<!-- api:begin (generated — do not edit) -->
# useMotion

Module: `src/composables/useMotion.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `hasStoredMotion` | `() => boolean` | — |
| `fibDurationForHeight` | `(height: number) => number` | — |
| `getMotion` | `() => MotionMode` | — |
| `setMotion` | `(mode: MotionMode, opts?: { persist?: boolean \| undefined; } \| undefined) => void` | — |
| `initMotion` | `(force?: boolean \| undefined) => void` | — |
| `useReducedMotion` | `() => { reduced: ComputedRef<boolean>; off: ComputedRef<boolean>; }` | — |
| `MOTION_DURATIONS` | `{ readonly 0: 0; readonly 55: 55; readonly 89: 89; readonly 144: 144; readonly 233: 233; readonly 377: 377; readonly 610: 610; readonly 987: 987; readonly instant: 89; readonly fast: 144; readonly base: 233; readonly slow: 377; readonly slower: 610; readonly slowest: 987; }` | — |
| `motionMode` | `Readonly<Ref<MotionMode, MotionMode>>` | — |

## Types

- `MotionMode`: `MotionMode`
<!-- api:end -->

## Usage & gotchas

- State (`motionMode`) is a module-level reactive singleton shared across the app; `setMotion(mode)` sets `data-motion="<mode>"` on `document.documentElement` (or removes it for `"auto"`).
- `localStorage` persistence (`<storagePrefix>motion`) is governed by `getThemePersistence()` from `useTheme` unless overridden via `setMotion(mode, { persist })`; `initMotion()` restores the stored mode (or `"auto"`) without re-writing storage.
- `useReducedMotion()` binds a shared `matchMedia("(prefers-reduced-motion: reduce)")` listener once on the client and returns `reduced` (`true` for `"off"`, `"reduce"`, or OS-reduced `"auto"`; `false` for `"full"`) and `off` (`mode === "off"`).
- SSR & helpers: all DOM/storage calls guard `window` and `document` for SSR safety; `fibDurationForHeight(height)` maps heights (`<= 144 / 377 / 987 / > 987` px) to Fibonacci durations (`144 / 233 / 377 / 610` ms).

## Minimal example

```vue
<script setup lang="ts">
import { onMounted } from 'vue';
import { initMotion, setMotion, motionMode, useReducedMotion } from '@vanduo-oss/vd3';

const { reduced, off } = useReducedMotion();

onMounted(() => initMotion());
</script>

<template>
  <div>
    <p>Mode: {{ motionMode }} (reduced: {{ reduced }}, off: {{ off }})</p>
    <button type="button" @click="setMotion('reduce')">Reduce motion</button>
    <button type="button" @click="setMotion('auto')">Follow OS</button>
  </div>
</template>
```
