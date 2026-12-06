---
name: use-dock-brand-spin
export: useDockBrandSpin
docs: https://vd3.vanduo.dev/components/dock.md
---

<!-- api:begin (generated — do not edit) -->
# useDockBrandSpin

Module: `src/composables/useDockBrandSpin.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `ensureDockBrandSpin` | `(spin: HTMLElement, durationMs: number) => Animation \| null` | Keep a continuous rotation on the brand mark, preserving the current angle. |
| `settleDockBrandSpin` | `(spin: HTMLElement, reducedMotion?: boolean \| undefined) => void` | Ease the mark back to the next upright (0deg) pose. |
| `useDockBrandSpin` | `(dockEl: Ref<HTMLElement \| null, HTMLElement \| null>, enabled: Ref<boolean, boolean>) => void` | Spins `.vd-dock-brand-spin` on hover, focus, and while the dock is morphing, then coasts to upright. Touch release settles immediately so a sticky :hover cannot leave the mark spinning. |
| `DOCK_BRAND_ANGLE_VAR` | `"--vd-dock-brand-angle"` | — |
| `DOCK_BRAND_SPIN_NAME` | `"vd-dock-brand-spin"` | — |
| `DOCK_BRAND_SETTLE_NAME` | `"vd-dock-brand-settle"` | — |
| `DOCK_SPIN_HOVER_MS` | `5000` | — |
| `DOCK_SPIN_MORPH_MS` | `900` | — |
| `DOCK_SPIN_SETTLE_MIN_MS` | `600` | — |
| `DOCK_SPIN_SETTLE_MAX_MS` | `1800` | — |
<!-- api:end -->

## Usage & gotchas

- Requires both `.vd-dock-brand` (the interactive trigger) and `.vd-dock-brand-spin` (the rotating element) inside `dockEl`; if either is missing or `enabled` is `false`, no listeners are attached.
- Drives rotation via the Web Animations API on the `--vd-dock-brand-angle` (`DOCK_BRAND_ANGLE_VAR`) CSS custom property, so `.vd-dock-brand-spin` CSS must read `var(--vd-dock-brand-angle, 0deg)` in its `transform`.
- Watches `[dockEl, enabled]` with `flush: "post"` and observes `class` changes on `dockEl` via `MutationObserver` to speed up rotation (`DOCK_SPIN_MORPH_MS`, `900ms`) while `.is-morphing` is set and coast back to `0deg` when idle; non-mouse `pointerup`/`pointercancel` settles immediately to prevent sticky `:hover` on touch devices.
- Respects `(prefers-reduced-motion: reduce)` by snapping `--vd-dock-brand-angle` to `0deg`; `onUnmounted` removes all listeners, disconnects the observer, and settles the angle to `0deg`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useDockBrandSpin } from "@vanduo-oss/vd3";

const dockEl = ref<HTMLElement | null>(null);
const spinEnabled = ref(true);

useDockBrandSpin(dockEl, spinEnabled);
</script>

<template>
  <nav ref="dockEl" class="vd-dock">
    <button type="button" class="vd-dock-brand" aria-label="Toggle dock">
      <span class="vd-dock-brand-spin" aria-hidden="true">✦</span>
    </button>
  </nav>
</template>
```
