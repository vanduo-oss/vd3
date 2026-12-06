---
name: use-water-field
export: useWaterField
docs: https://vd3.vanduo.dev/effects/water-field.md
---

<!-- api:begin (generated — do not edit) -->
# useWaterField

Module: `src/composables/useWaterField.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useWaterField` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>, options?: UseWaterFieldOptions \| undefined) => void` | Scans `.vd-water-field` hosts under `root` and drives each with a vanilla WebGL Water Field engine. Theme tokens and `--vd-water-*` knobs re-read on `data-theme` / style mutations. Engines run only while active (`.vd-water-field-active` or `data-vd-water-active`). |

## Types

- `UseWaterFieldOptions`: `UseWaterFieldOptions`
<!-- api:end -->

## Usage & gotchas

- **Active-state gating**: Scans `root.value` once on `onMounted` (no-op on the server) for `.vd-water-field` descendants and reuses `canvas.vd-water-field-canvas` or appends one. Each WebGL engine only runs while its host has `.vd-water-field-active` or a `data-vd-water-active` attribute whose value is not `"false"`.
- **Live theme & knob syncing**: Watches `<html>` attributes (`data-theme`, `style`, `class`, `data-primary`, `data-neutral`, `data-palette`) to sync theme colors and `--vd-water-*` CSS custom properties, and watches each host's `class`, `data-vd-water-active`, and `style` to start/stop and re-sync dynamically.
- **Reduced motion**: Follows `prefers-reduced-motion: reduce` (recreating engines if the media preference changes at runtime) unless overridden via `options.reducedMotion`.
- **Teardown**: `onUnmounted` unbinds the shared passive `window` `pointermove` and `resize` listeners, cancels any pending resize `requestAnimationFrame`, disconnects both `MutationObserver`s, removes the media listener, and calls `destroy()` on every WebGL engine.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useWaterField } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const active = ref(true);

useWaterField(root);
</script>

<template>
  <section ref="root">
    <div class="vd-water-field" :class="{ 'vd-water-field-active': active }">
      <canvas class="vd-water-field-canvas" />
    </div>
    <button type="button" @click="active = !active">Toggle effect</button>
  </section>
</template>
```
