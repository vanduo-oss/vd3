---
name: use-lazy-load
export: useLazyLoad
docs: https://vd3.vanduo.dev/guides/lazy-loading.md
---

<!-- api:begin (generated — do not edit) -->
# useLazyLoad

Module: `src/composables/useLazyLoad.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useLazyLoad` | `(root?: Ref<HTMLElement \| null, HTMLElement \| null> \| undefined) => LazyLoadApi` | — |

## Types

- `LazyObserveOptions`: `LazyObserveOptions` — Options for the low-level {@link LazyLoadApi.observe}.
- `LoadSectionOptions`: `LoadSectionOptions` — Options for the high-level {@link LazyLoadApi.loadSection}.
- `LazyLoadApi`: `LazyLoadApi` — The object returned by {@link useLazyLoad}.
<!-- api:end -->

## Usage & gotchas

- Pass `root` to auto-wire `[data-vd-lazy]` descendants on mount (`data-vd-lazy` sets the URL; optional `data-vd-lazy-placeholder` selects `"skeleton"`, `"spinner"`, or custom HTML), with `data-vd-lazy-state` stamped `"loading"` → `"loaded"` / `"error"`; omit `root` to call `observe()`, `unobserve()`, or `loadSection()` imperatively.
- `loadSection()` rejects anything other than relative/same-origin or explicit `https:` URLs (dispatching `lazysection:error` and `onError`), aborts fetches after 10 s, and passes both fetched HTML and custom placeholder HTML through `installSanitizedHtml`.
- Placeholders and `lazysection:loading` fire immediately on `loadSection()`, while the `fetch` waits for first intersection (`lazysection:loaded` on success, or an inline `.vd-alert.vd-alert-error` and `lazysection:error` on failure).
- SSR & teardown: when `IntersectionObserver` is missing (SSR / legacy browsers), `observe()` invokes the callback eagerly; `onUnmounted` disconnects all observers, aborts active fetches, and clears timeout timers.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useLazyLoad } from '@vanduo-oss/vd3';

const root = ref<HTMLElement | null>(null);
useLazyLoad(root);
</script>

<template>
  <div ref="root">
    <section
      data-vd-lazy="/partials/analytics.html"
      data-vd-lazy-placeholder="spinner"
    />
  </div>
</template>
```
