---
name: vd-pagination
export: VdPagination
docs: https://vd3.vanduo.dev/components/pagination.md
---

<!-- api:begin (generated — do not edit) -->
# VdPagination

`import { VdPagination } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `number` | Yes | — |
| `total` | `number` | Yes | — |
| `maxVisible` | `number \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `align` | `"left" \| "center" \| "right" \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: number` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- `total` is the total number of pages (1-based `modelValue` from `1` to `total`), not the total item count; clicks on the current page, out-of-range targets, or while `disabled` are ignored without emitting.
- Page collapse is controlled by `maxVisible` (default `7`): when `total <= maxVisible`, every page is shown; otherwise pages `1` and `total` stay pinned with `.vd-pagination-ellipsis` (`aria-hidden="true"`) spanning gaps.
- Emits `update:modelValue` and also dispatches a bubbling native `CustomEvent("pagination:change", { detail: { page, totalPages } })` from the `<nav aria-label="Pagination">` root.
- Uses `<a class="vd-pagination-link" href="#">` with `@click.prevent`, setting `aria-current="page"` on the active page link and `.disabled` on the `Previous` / `Next` `<li>` wrappers at boundaries.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdPagination } from "@vanduo-oss/vd3";

const page = ref(1);
</script>

<template>
  <VdPagination v-model="page" :total="12" align="center" />
</template>
```
