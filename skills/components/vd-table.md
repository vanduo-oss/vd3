---
name: vd-table
export: VdTable
docs: https://vd3.vanduo.dev/components/table.md
---

<!-- api:begin (generated — do not edit) -->
# VdTable

`import { VdTable } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `columns` | `readonly Column[]` | Yes | — |
| `rows` | `readonly Record<string, string \| number>[]` | Yes | — |
| `striped` | `boolean \| undefined` | No | — |
| `bordered` | `boolean \| undefined` | No | — |
| `hover` | `boolean \| undefined` | No | — |
| `caption` | `string \| undefined` | No | — |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Wraps `<table class="vd-table">` in `<div class="vd-table-responsive">` so wide tables scroll horizontally instead of overflowing narrow containers.
- Cells render `row[col.key]` as plain text (`string | number`); there are no header or cell slots, and `Column.variant` is defined on the type but not rendered in markup.
- Renders `<th scope="col">` automatically and an optional `<caption class="vd-table-caption">` when `caption` is non-empty for screen-reader accessibility.
- Rows are keyed by array index (`rowIdx`), which is fine for plain text cells; pair with `striped`, `bordered`, and `hover` boolean flags as needed.

## Minimal example

```vue
<script setup lang="ts">
import { VdTable } from "@vanduo-oss/vd3";

const columns = [
  { key: "name", label: "Service" },
  { key: "status", label: "Status" },
];

const rows = [
  { name: "API", status: "Healthy" },
  { name: "Worker", status: "Idle" },
];
</script>

<template>
  <VdTable
    :columns="columns"
    :rows="rows"
    caption="System status"
    striped
    hover
  />
</template>
```
