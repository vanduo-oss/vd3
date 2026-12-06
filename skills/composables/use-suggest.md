---
name: use-suggest
export: useSuggest
docs: https://vd3.vanduo.dev/components/autocomplete.md
---

<!-- api:begin (generated — do not edit) -->
# useSuggest

Module: `src/composables/useSuggest.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useSuggest` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | — |
<!-- api:end -->

## Usage & gotchas

- **Pre-render `.vd-suggest-wrapper` in Vue templates**: If an `[data-vd-suggest]` or `[data-vd-autocomplete]` `<input>` is not already inside `.vd-suggest-wrapper` or `.vd-autocomplete-wrapper`, `useSuggest` creates a `<div class="vd-suggest-wrapper">` and reparents the input via `insertBefore`/`appendChild`, which moves a Vue-managed DOM node.
- **Static vs. remote data & allowlist**: Inline suggestions read from `data-vd-suggest` or `data-vd-autocomplete` (JSON array of strings / `{ label?, text?, value? }` objects, or a comma-separated string). Remote `data-vd-suggest-url` fetches (`?q=...`, `200ms` debounce) are blocked unless same-origin or listed in `data-vd-suggest-allowlist` (comma-separated origins).
- **Threshold & events**: Search runs once input length meets `data-vd-suggest-min-chars` (default `1`) or on `ArrowDown` / `focus`. Selecting an item updates `input.value` and dispatches a bubbling `suggest:select` `CustomEvent` with `detail: { value, item, index }`.
- **Mount scan, SSR & teardown**: `useSuggest` scans `root.value` once in `onMounted` (no-op when `window` is undefined); dynamically added inputs are not auto-wired. `onUnmounted` removes input listeners, clears any pending debounce timer, and removes the generated `<ul class="vd-suggest-list">` element.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useSuggest } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const selected = ref("");

useSuggest(root);

function onSelect(e: Event) {
  selected.value = (e as CustomEvent<{ value: string }>).detail.value;
}
</script>

<template>
  <div ref="root" @suggest:select="onSelect">
    <div class="vd-suggest-wrapper">
      <input
        type="text"
        class="vd-input"
        placeholder="Search frameworks…"
        data-vd-suggest='["Vue", "Nuxt", "Vite", "Vanduo"]'
        data-vd-suggest-min-chars="1"
      />
    </div>
  </div>
</template>
```
