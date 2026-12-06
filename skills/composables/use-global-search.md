---
name: use-global-search
export: useGlobalSearch
docs: https://vd3.vanduo.dev/components/global-search.md
---

<!-- api:begin (generated — do not edit) -->
# useGlobalSearch

Module: `src/composables/useGlobalSearch.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useGlobalSearch` | `(options: UseGlobalSearchOptions) => UseGlobalSearchController` | — |

## Types

- `GlobalSearchHit`: `GlobalSearchHit` — Headless global command-palette search — engine-agnostic overlay modal. Pass a `GlobalSearchAdapter` to wire HybridSearch, a REST API, or in-memory data. SSR-safe: global keydown listeners register in `onMounted`.
- `GlobalSearchGroup`: `GlobalSearchGroup`
- `GlobalSearchAdapter`: `GlobalSearchAdapter`
- `GlobalSearchShortcutOptions`: `GlobalSearchShortcutOptions`
- `UseGlobalSearchAiOptions`: `UseGlobalSearchAiOptions`
- `UseGlobalSearchOptions`: `UseGlobalSearchOptions` — Every option except `progressMessage` is read once when the composable is created. Pass `progressMessage` as a ref or getter to keep it live; change any other option by re-creating the controller.
- `UseGlobalSearchController`: `UseGlobalSearchController`
<!-- api:end -->

## Usage & gotchas

- Headless command-palette controller requiring `options.adapter` (`{ search(query, { ai }), warmup?(ai) }`); all options except `progressMessage` (`MaybeRefOrGetter<string>`) are read once when created.
- SSR-safe: registers `handleGlobalKeydown` on `document` in `onMounted` and removes it in `onUnmounted` — handles `Cmd/Ctrl+K` (or custom `shortcut.key`) and `/` (ignored inside `INPUT`, `TEXTAREA`, or `contentEditable`) to open, plus `Escape`, `ArrowDown`, `ArrowUp`, and `Enter` while open.
- Uses a sequence counter (`searchSeq`) to discard stale async responses and sets `searching.value = true` immediately during the debounce window (`debounceMs` default `350`, `minQueryLength` default `2`) to prevent empty-state flicker.
- `move()` and `select()` index into `ordered` (results flattened by `groups` via `groupBy`, default `categoryPath || category || "Other"`), `setAiEnabled()` persists to `localStorage` when `ai.persistKey` is set and triggers `adapter.warmup?.(true)`, and `highlight()` HTML-escapes text before wrapping the first match in `<mark>`.

## Minimal example

```vue
<script setup lang="ts">
import { useGlobalSearch, type GlobalSearchHit } from "@vanduo-oss/vd3";

const hits: GlobalSearchHit[] = [
  { id: "btn", title: "Button", route: "/components/button", icon: "cube", category: "Components", categoryPath: "Components" },
];

const { isOpen, query, groups, activeIndex, ordered, close, select, highlight } = useGlobalSearch({
  adapter: {
    async search(q) {
      return hits.filter((h) => h.title.toLowerCase().includes(q.toLowerCase()));
    },
  },
  onSelect: (hit) => console.log("Navigate to:", hit.route),
});
</script>

<template>
  <div v-if="isOpen" role="dialog" aria-modal="true">
    <input v-model="query" type="search" placeholder="Search..." autofocus />
    <button type="button" @click="close">Close</button>
    <section v-for="group in groups" :key="group.categoryPath">
      <h4>{{ group.categoryPath }}</h4>
      <button
        v-for="hit in group.results"
        :key="hit.id"
        type="button"
        :class="{ 'is-active': ordered[activeIndex]?.id === hit.id }"
        @click="select(ordered.indexOf(hit))"
        v-html="highlight(hit.title)"
      />
    </section>
  </div>
</template>
```
