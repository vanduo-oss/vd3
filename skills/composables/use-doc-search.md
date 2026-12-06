---
name: use-doc-search
export: useDocSearch
docs: https://vd3.vanduo.dev/components/doc-search.md
---

<!-- api:begin (generated — do not edit) -->
# useDocSearch

Module: `src/composables/useDocSearch.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useDocSearch` | `(docs: MaybeRefOrGetter<DocSearchDoc[]>, options?: UseDocSearchOptions \| undefined) => UseDocSearchController` | — |

## Types

- `DocSearchDoc`: `DocSearchDoc` — A searchable document supplied by the caller.
- `DocSearchResult`: `DocSearchResult` — A ranked, render-ready search result.
- `UseDocSearchOptions`: `UseDocSearchOptions`
- `UseDocSearchController`: `UseDocSearchController`
<!-- api:end -->

## Usage & gotchas

- Headless controller: pass `docs` as a static array, `Ref`, or getter (`MaybeRefOrGetter<DocSearchDoc[]>`). `query`, `results`, `isOpen`, and `activeIndex` are reactive refs; `titleHtml` and `excerptHtml` are HTML-escaped and safe to render with `v-html` (`highlightTag` is whitelisted to `mark | span | strong | em`).
- Mutating `query` triggers a debounced search (`debounceMs` default `150`, `minQueryLength` default `2`) and opens `isOpen` when the trimmed query meets the threshold; call `search(q?)` for synchronous, un-debounced ranking.
- Bind `@keydown="handleKeydown"` on the search input to wire `ArrowDown`/`ArrowUp` (`navigate`), `Enter` (`select`), `Escape`, and `Tab` (`close`); `select()` clears `query` and `results`, closes the panel, and invokes `options.onSelect`.
- SSR-safe: reactive state is created during setup, while the global `Cmd/Ctrl+K` keydown listener (enabled by default; focuses and selects `options.input?.value`) is registered in `onMounted` and cleaned up with any pending debounce timer in `onUnmounted`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useDocSearch, type DocSearchDoc } from "@vanduo-oss/vd3";

const inputEl = ref<HTMLInputElement | null>(null);
const docs: DocSearchDoc[] = [
  { title: "Buttons", category: "Components", content: "Primary and ghost button variants." },
  { title: "Datepicker", category: "Interactive", content: "Calendar popup and range selection." },
];

const { query, results, isOpen, activeIndex, handleKeydown, select } = useDocSearch(docs, {
  input: inputEl,
  onSelect: (hit) => console.log("Selected:", hit.href),
});
</script>

<template>
  <input
    ref="inputEl"
    v-model="query"
    type="search"
    placeholder="Search docs (Cmd/Ctrl+K)..."
    @keydown="handleKeydown"
  />
  <ul v-if="isOpen && results.length">
    <li
      v-for="(item, i) in results"
      :key="item.id"
      :class="{ 'is-active': i === activeIndex }"
      @click="select(i)"
    >
      <span v-html="item.titleHtml" />
    </li>
  </ul>
</template>
```
