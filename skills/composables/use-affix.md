---
name: use-affix
export: useAffix
docs: https://vd3.vanduo.dev/guides/vd3-ecosystem.md
---

<!-- api:begin (generated — do not edit) -->
# useAffix

Module: `src/composables/useAffix.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useAffix` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | — |
<!-- api:end -->

## Usage & gotchas

- Scans `root.value` once in `onMounted` for `.vd-affix`, `.vd-sticky`, or `[data-vd-affix]` elements, inserts a `1px` hidden sentinel before each, and uses `IntersectionObserver` to toggle `.is-stuck` and dispatch bubbling `affix:stuck` / `affix:unstuck` `CustomEvent`s (`detail: { offset, root }`).
- Reads `data-vd-affix-offset` (integer px, default `0`) and sets `--vd-affix-top-offset` on the element; pair with Vanduo sticky CSS (e.g. `position: sticky; top: var(--vd-affix-top-offset, 0px)`).
- Automatically resolves the nearest overflowing scrollable ancestor (`overflow-y`/`overflow-x` `auto | scroll | overlay`) as the observer `root`, falling back to the viewport (`null`).
- SSR-safe (`typeof window === "undefined"` guard) and disconnects observers / removes sentinels on unmount, but elements inserted dynamically after mount are not scanned.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useAffix } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useAffix(root);
</script>

<template>
  <div ref="root">
    <header class="vd-affix" data-vd-affix-offset="16">Sticky header</header>
    <p>Scrollable page content…</p>
  </div>
</template>
```
