---
name: use-search
export: useSearch
docs: https://vd3.vanduo.dev/interactive/search.md
---

<!-- api:begin (generated — do not edit) -->
# useSearch

Module: `src/composables/useSearch.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useSearch` | `(root?: Ref<HTMLElement \| null, HTMLElement \| null> \| undefined) => SearchRegistry` | Returns the process-global search registry. The old shim's `useSearch(root)` call shape keeps working — the `root` ref remains part of the public contract (so future versions could scope registration) but is not consumed today. vd3 extensions: - `root` is now optional (`useSearch()` is valid). - The registry API is returned (the old shim returned `void`); old call sites that discard the result are unaffected. - No lifecycle hooks are used, so this may also be called from app-level code outside a component `setup()` — the pure replacement for the old global-registry access pattern. |

## Types

- `SearchResult`: `SearchResult` — Result shape returned by a source's `fetch`.
- `SearchFetchContext`: `SearchFetchContext` — Second argument passed to a source's `fetch`.
- `SearchFetch`: `SearchFetch`
- `SearchSource`: `SearchSource` — Source shape accepted by `register`.
- `RegisteredSearchSource`: `RegisteredSearchSource` — Frozen record stored in the registry (defaults applied).
- `SearchSourceResults`: `SearchSourceResults` — Per-source slice of a query result.
- `SearchQueryOptions`: `SearchQueryOptions`
- `SearchQueryResult`: `SearchQueryResult`
- `SearchRegistry`: `SearchRegistry` — The registry API returned by `useSearch()`.
<!-- api:end -->

## Usage & gotchas

- Returns a frozen module-scope singleton `SearchRegistry` (`register`, `unregister`, `list`, `query`) with no Vue lifecycle hooks, so it can be called inside or outside `setup()`; `root` is optional and currently unused (`void root`).
- **SSR & persistence caveat:** because the source map lives at module scope, registered sources survive component unmounts and are shared across requests under SSR—register sources only in client-side code.
- `register(source)` throws synchronously if `name` is empty, `fetch` is not a function, or `name` is already registered; call `unregister(name)` if a component-owned source should be removed on unmount.
- `query(text, { signal, limitPerSource })` trims `text` (an empty trimmed string resolves immediately without invoking `fetch`), runs all sources in parallel (`limit` defaults to `10`), and converts non-abort rejections into `{ results: [], error }` while rethrowing `AbortError`. `vd3` does not ship a search overlay UI.

## Minimal example

```ts
import { useSearch } from '@vanduo-oss/vd3';

const search = useSearch();

search.register({
  name: 'docs',
  label: 'Documentation',
  limit: 5,
  async fetch(q, { signal, limit }) {
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&limit=${limit}`, { signal });
    return res.json();
  },
});

const { text, sources } = await search.query('button');
```
