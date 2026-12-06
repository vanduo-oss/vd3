---
name: vd-data-table
export: VdDataTable
docs: https://vd3.vanduo.dev/components/table.md
---

<!-- api:begin (generated — do not edit) -->
# VdDataTable

`import { VdDataTable } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `columns` | `readonly DataTableColumn[]` | Yes | — |
| `rows` | `readonly TableRow[]` | Yes | — |
| `striped` | `boolean \| undefined` | No | — |
| `bordered` | `boolean \| undefined` | No | — |
| `hover` | `boolean \| undefined` | No | — |
| `sm` | `boolean \| undefined` | No | — |
| `caption` | `string \| undefined` | No | — |
| `rowKey` | `string \| ((row: TableRow, index: number) => string) \| undefined` | No | — |
| `selectable` | `DataTableSelectable \| undefined` | No | — |
| `page` | `number \| undefined` | No | — |
| `pageSize` | `number \| undefined` | No | — |
| `search` | `string \| undefined` | No | — |
| `sort` | `TableSort \| undefined` | No | — |
| `selected` | `readonly string[] \| undefined` | No | — |
| `searchable` | `boolean \| undefined` | No | — |
| `searchPlaceholder` | `string \| undefined` | No | — |
| `searchKeys` | `readonly string[] \| undefined` | No | — |
| `manual` | `boolean \| undefined` | No | — |
| `loading` | `boolean \| undefined` | No | — |
| `emptyTitle` | `string \| undefined` | No | — |
| `emptyDescription` | `string \| undefined` | No | — |
| `maxHeight` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `update:page` | `value: number` |
| `update:search` | `value: string` |
| `update:sort` | `value: TableSort` |
| `update:selected` | `value: string[]` |
| `row-click` | `row: TableRow` |

## Slots

| Slot | Signature |
| --- | --- |
| `toolbar` | `((props: {}) => any) \| undefined` |
| `loading` | `((props: {}) => any) \| undefined` |
| `empty` | `((props: {}) => any) \| undefined` |
| `footer` | `((props: {}) => any) \| undefined` |
| `[`header-${string}`]` | `((props: { column: DataTableColumn; }) => any) \| undefined` |
| `[`cell-${string}`]` | `((props: { row: TableRow; column: DataTableColumn; value: unknown; }) => any) \| undefined` |

## Exported Types

- `TableRow`: `TableRow`
- `TableSort`: `TableSort`
- `DataTableSelectable`: `DataTableSelectable`
- `DataTableAlign`: `DataTableAlign`
- `DataTableVariant`: `DataTableVariant`
- `DataTableColumn`: `DataTableColumn`
<!-- api:end -->

## Usage & gotchas

- Runs client-side search → sort → pagination automatically via `useTableState` (`pageSize` defaults to `10`); pass `manual` (`true`) when the parent owns server-side filtering, sorting, and slicing.
- `rowKey` defaults to `"id"` and falls back to the visible row index when missing—supply a unique `rowKey` field or `(row, index) => string` function whenever `selectable` (`"single" | "multiple"`) is enabled.
- Set `sortable: true` on `DataTableColumn` entries to render header sort buttons with `aria-sort` cycling `asc → desc → none`; use `searchKeys` with `searchable` to restrict text filtering to specific columns.
- Customize headers and cells with `#header-<key="{ column }">` and `#cell-<key="{ row, column, value }">`, or replace built-in chrome via `#toolbar`, `#loading`, `#empty`, and `#footer` (which replaces `VdPagination`). Note clicking anywhere in a row emits `row-click`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import {
  VdBadge,
  VdDataTable,
  type DataTableColumn,
  type TableRow,
  type TableSort,
} from "@vanduo-oss/vd3";

const columns: DataTableColumn[] = [
  { key: "name", label: "Name", sortable: true },
  { key: "role", label: "Role", align: "center" },
];

const rows: TableRow[] = [
  { id: "1", name: "Ada Lovelace", role: "Admin" },
  { id: "2", name: "Grace Hopper", role: "Editor" },
  { id: "3", name: "Alan Turing", role: "Viewer" },
];

const page = ref(1);
const sort = ref<TableSort>({ key: "name", dir: "asc" });
const selected = ref<string[]>([]);
</script>

<template>
  <VdDataTable
    v-model:page="page"
    v-model:sort="sort"
    v-model:selected="selected"
    :columns="columns"
    :rows="rows"
    :page-size="2"
    searchable
    selectable="multiple"
    hover
  >
    <template #cell-role="{ value }">
      <VdBadge variant="secondary">{{ value }}</VdBadge>
    </template>
  </VdDataTable>
</template>
```
