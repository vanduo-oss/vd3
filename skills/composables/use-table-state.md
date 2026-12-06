---
name: use-table-state
export: useTableState
docs: https://vd3.vanduo.dev/components/table.md
---

<!-- api:begin (generated — do not edit) -->
# useTableState

Module: `src/composables/useTableState.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useTableState` | `<T extends TableRow = TableRow>(options: UseTableStateOptions<T>) => UseTableStateReturn<T>` | Headless table pipeline: search → sort → page, plus row selection. SSR-safe (no window/document). Pass `manual: true` when the parent already sliced the rows (server-side). |

## Types

- `TableSortDir`: `TableSortDir`
- `TableSort`: `TableSort`
- `TableRow`: `TableRow`
- `UseTableStateOptions`: `UseTableStateOptions<T>`
- `UseTableStateReturn`: `UseTableStateReturn<T>`
<!-- api:end -->

## Usage & gotchas

- **Headless & SSR-safe**: `useTableState` uses only Vue reactivity (`ref`, `computed`, `watch`) with no `window` or `document` access, making it safe for SSR and headless usage.
- **Stable `getRowId` contract**: `getRowId(row, index)` is evaluated over `viewRows` (the current page slice), so `index` is page-relative—always return a unique stable identifier from `row` (e.g., `row.id`) when using row selection across pages or sorts.
- **Reactive inputs & search scope**: `rows`, `pageSize` (default `10`), `searchKeys`, and `manual` accept plain values, `Ref`s, or getter functions. When `searchKeys` is omitted or empty, search scans all `Object.values(row)`.
- **Client vs. server (`manual`) mode**: In client mode, `search` → `sort` → `page` runs locally and `page` auto-clamps downward if filtering shrinks `totalPages`. Pass `manual: true` when the parent handles filtering/sorting/slicing; `viewRows` then returns `rows` directly.
- **Page-scoped `toggleAll()`**: `toggleAll()` toggles only the IDs visible in `viewRows` while preserving selections on other pages.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useTableState } from "@vanduo-oss/vd3";

const rows = ref([
  { id: "1", name: "Alpha", role: "Admin" },
  { id: "2", name: "Beta", role: "Editor" },
  { id: "3", name: "Gamma", role: "Viewer" },
]);

const { viewRows, search, sort, page, totalPages, selectedIds, toggle, toggleAll, allVisibleSelected } =
  useTableState({
    rows,
    getRowId: (row) => row.id,
    pageSize: 2,
    searchKeys: ["name", "role"],
  });
</script>

<template>
  <div>
    <input v-model="search" class="vd-input" placeholder="Filter rows…" />
    <button type="button" @click="sort = { key: 'name', dir: sort.dir === 'asc' ? 'desc' : 'asc' }">
      Sort by name ({{ sort.dir }})
    </button>
    <table>
      <thead>
        <tr>
          <th><input type="checkbox" :checked="allVisibleSelected" @change="toggleAll" /></th>
          <th>Name</th>
          <th>Role</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in viewRows" :key="row.id">
          <td>
            <input type="checkbox" :checked="selectedIds.includes(row.id)" @change="toggle(row.id)" />
          </td>
          <td>{{ row.name }}</td>
          <td>{{ row.role }}</td>
        </tr>
      </tbody>
    </table>
    <button type="button" :disabled="page <= 1" @click="page--">Prev</button>
    <span>{{ page }} / {{ totalPages }}</span>
    <button type="button" :disabled="page >= totalPages" @click="page++">Next</button>
  </div>
</template>
```
