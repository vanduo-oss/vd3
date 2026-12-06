---
name: use-morph-badges
export: useMorphBadges
docs: https://vd3.vanduo.dev/effects/morph.md
---

<!-- api:begin (generated — do not edit) -->
# useMorphBadges

Module: `src/composables/useMorphBadges.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useMorphBadges` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | Ports the docs-only multi-state morph badge cycling from `docs/js/modules/demos.js` (`initSectionDemos`). Wires `[data-vd-morph="manual"][data-morph-states]` badges to cycle through `data-morph-states` / `-classes` / `-icons` on click, swapping the badge variant class and the current/next content with the morph wave. |
<!-- api:end -->

## Usage & gotchas

- Targets `[data-vd-morph="manual"][data-morph-states]` inside `root` on mount; the `="manual"` value keeps `useMorph` from attaching a competing click handler.
- `data-morph-states`, `data-morph-classes`, and `data-morph-icons` are parsed with unguarded `JSON.parse`—malformed JSON throws during mount, and icons are rendered as `<i class="vd-icon <icon>">`.
- Unlike `useMorph`, `useMorphBadges` does not auto-create `.vd-morph-wave` or `.vd-morph-shine`: your markup must already contain `.vd-morph-wave`, `.vd-morph-current`, and `.vd-morph-next`.
- Timing & teardown: reads `--vd-morph-duration` (default `600` ms) with an 80 ms post-settle click lock; DOM queries run only in `onMounted` (SSR-safe), and click listeners are removed on `onUnmounted`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useMorphBadges } from '@vanduo-oss/vd3';

const root = ref<HTMLElement | null>(null);
useMorphBadges(root);
</script>

<template>
  <div ref="root">
    <button
      type="button"
      class="vd-badge vd-badge-info vd-morph"
      data-vd-morph="manual"
      data-morph-states='["Syncing","Synced","Failed"]'
      data-morph-classes='["vd-badge-info","vd-badge-success","vd-badge-error"]'
      data-morph-icons='["ph-arrows-clockwise","ph-check","ph-warning"]'
    >
      <span class="vd-morph-wave" aria-hidden="true" />
      <span class="vd-morph-current">Syncing</span>
      <span class="vd-morph-next">Synced</span>
    </button>
  </div>
</template>
```
