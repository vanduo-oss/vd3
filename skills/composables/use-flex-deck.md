---
name: use-flex-deck
export: useFlexDeck
docs: https://vd3.vanduo.dev/components/flex-deck.md
---

<!-- api:begin (generated — do not edit) -->
# useFlexDeck

Module: `src/composables/useFlexDeck.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useFlexDeck` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | Scans `root` for `.vd-flex-deck` containers (including `root` itself when it matches; containers with `data-vd-flex-deck="manual"` are skipped) and wires click + keyboard (Enter, Space, ArrowLeft/Right, ArrowUp/Down when stacked vertically, Home, End) activation with `role="button"` and `aria-pressed`. |
<!-- api:end -->

## Usage & gotchas

- Scans `root` inside `onMounted` (SSR-safe via `typeof window === "undefined"` guard), including `root` itself if it matches `.vd-flex-deck`; containers with `data-vd-flex-deck="manual"` are skipped.
- Expects `.vd-flex-deck-item` children; each item receives `tabindex="0"` (if omitted), `role="button"`, and `aria-pressed`, which stays synced with `.is-active` via a `MutationObserver` watching `class` mutations.
- Click and keyboard events (`Enter`, `Space`, `ArrowLeft`/`ArrowRight`, `Home`/`End`, and `ArrowUp`/`ArrowDown` when `getComputedStyle(container).flexDirection === "column"`) are delegated on the container, toggling `.is-active` and moving focus with `preventScroll: true`.
- `onUnmounted` removes delegated click/keydown listeners and disconnects the `MutationObserver`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useFlexDeck } from "@vanduo-oss/vd3";

const deck = ref<HTMLElement | null>(null);
useFlexDeck(deck);
</script>

<template>
  <div ref="deck" class="vd-flex-deck">
    <div class="vd-flex-deck-item is-active">Panel 1</div>
    <div class="vd-flex-deck-item">Panel 2</div>
    <div class="vd-flex-deck-item">Panel 3</div>
  </div>
</template>
```
