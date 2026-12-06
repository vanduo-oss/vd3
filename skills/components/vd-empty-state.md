---
name: vd-empty-state
export: VdEmptyState
docs: https://vd3.vanduo.dev/components/table.md
---

<!-- api:begin (generated — do not edit) -->
# VdEmptyState

`import { VdEmptyState } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `icon` | `string \| undefined` | No | — |
| `title` | `string \| undefined` | No | — |
| `description` | `string \| undefined` | No | — |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `action` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Renders `.vd-empty` with optional `icon` (rendered via `VdIcon` at `size="lg"`), `title`, `description`, and `#action` slot—each element is omitted from the DOM when empty or unset.
- Use the `#action` slot for a primary recovery control (such as a `VdButton` to reset filters or create an item); `VdDataTable` also renders `VdEmptyState` internally as its default `#empty` fallback.
- The root element does not set `role="status"` or `aria-live`, so wrap or annotate it externally if empty-state transitions should be announced dynamically.

## Minimal example

```vue
<script setup lang="ts">
import { VdButton, VdEmptyState } from "@vanduo-oss/vd3";

function resetFilters() {
  // Clear active filters
}
</script>

<template>
  <VdEmptyState
    icon="table"
    title="No matching records"
    description="Try clearing your search or adjusting filters."
  >
    <template #action>
      <VdButton variant="secondary" @click="resetFilters">Reset filters</VdButton>
    </template>
  </VdEmptyState>
</template>
```
