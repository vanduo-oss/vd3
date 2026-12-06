---
name: use-morph
export: useMorph
docs: https://vd3.vanduo.dev/effects/morph.md
---

<!-- api:begin (generated — do not edit) -->
# useMorph

Module: `src/composables/useMorph.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useMorph` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | Reproduces `framework/js/components/morph.js`: a liquid wave content-swap on click for `.vd-morph` / `[data-vd-morph]` elements. Auto-creates the `.vd-morph-wave` / `.vd-morph-shine` layers, originates the wave at the pointer, adds `.is-morphing` for the animation window, then swaps `.vd-morph-current` ⇄ `.vd-morph-next`. `[data-vd-morph="manual"]` opts out of the click handler. |
<!-- api:end -->

## Usage & gotchas

- Scans `root` on mount for `.vd-morph, [data-vd-morph]` (skipping `[data-vd-morph="manual"]`), auto-inserts `.vd-morph-wave` and `.vd-morph-shine` (`aria-hidden="true"`) if missing, and swaps `.vd-morph-current` ⇄ `.vd-morph-next` on click.
- Originates the wave at the pointer coordinates (or element center if unavailable), applies `.is-morphing` for `--vd-morph-duration` (default `600` ms), briefly applies `.is-morph-settling` to prevent reverse-transition flashes, and enforces an 80 ms post-settle cooldown.
- Elements added dynamically after mount are not wired (no `refresh()` helper is exposed).
- SSR & teardown: DOM reads and listeners are registered in `onMounted` and removed in `onUnmounted`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useMorph } from '@vanduo-oss/vd3';

const root = ref<HTMLElement | null>(null);
useMorph(root);
</script>

<template>
  <div ref="root">
    <button type="button" class="vd-btn vd-morph">
      <span class="vd-morph-current">Follow</span>
      <span class="vd-morph-next">Following</span>
    </button>
  </div>
</template>
```
