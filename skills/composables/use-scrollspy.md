---
name: use-scrollspy
export: useScrollspy
docs: https://vd3.vanduo.dev/components/scrollspy.md
---

<!-- api:begin (generated — do not edit) -->
# useScrollspy

Module: `src/composables/useScrollspy.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useScrollspy` | `(ids: string[], options?: { offset?: number \| undefined; rootMargin?: string \| undefined; } \| undefined) => { activeId: Ref<string \| null, string \| null>; }` | — |
<!-- api:end -->

## Usage & gotchas

- Queries `document.getElementById(id)` once on `onMounted` for the passed `ids` array; `ids` is not reactive, so sections added or renamed after mount are not observed.
- `activeId` initializes to `ids[0] ?? null` and resolves to the first ID in `ids` order currently intersecting (`options.offset` defaults to `96` px, producing `rootMargin: "-96px 0px -60% 0px"` unless `options.rootMargin` is overridden).
- SSR & teardown: guards `window` and `"IntersectionObserver" in window` in `onMounted` (leaving `activeId` at `ids[0] ?? null` when unavailable), and disconnects the observer on `onUnmounted`.

## Minimal example

```vue
<script setup lang="ts">
import { useScrollspy } from '@vanduo-oss/vd3';

const sections = ['overview', 'api', 'examples'];
const { activeId } = useScrollspy(sections, { offset: 80 });
</script>

<template>
  <nav>
    <a
      v-for="id in sections"
      :key="id"
      :href="`#${id}`"
      :class="{ 'is-active': activeId === id }"
    >
      {{ id }}
    </a>
  </nav>
</template>
```
