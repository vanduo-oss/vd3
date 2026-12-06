---
name: vd-collection
export: VdCollection
docs: https://vd3.vanduo.dev/components/collection.md
---

<!-- api:begin (generated — do not edit) -->
# VdCollection

`import { VdCollection } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `items` | `readonly CollectionItem[]` | Yes | — |
| `header` | `string \| undefined` | No | — |
| `hoverable` | `boolean \| undefined` | No | — |
| `bordered` | `boolean \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Each entry in `items` uses `{ id, title, subtitle?, avatar?, action? }`; `CollectionItem` is internal to the component and not exported from `@vanduo-oss/vd3`.
- `item.action` renders as plain text inside `.vd-collection-action`—there are no item slots or click emits on `VdCollection` itself.
- When `item.avatar` is provided, the `<img>` `alt` falls back to `item.subtitle || item.title`, so keep those fields descriptive for screen readers.
- `header` renders an `<h3>` inside `.vd-collection-header` only when non-empty; align surrounding page headings accordingly.

## Minimal example

```vue
<script setup lang="ts">
import { VdCollection } from "@vanduo-oss/vd3";

const items = [
  { id: 1, title: "Ada Lovelace", subtitle: "Analytical Engine", action: "Owner" },
  { id: 2, title: "Grace Hopper", subtitle: "Compiler Design", action: "Editor" },
];
</script>

<template>
  <VdCollection
    header="Team"
    :items="items"
    hoverable
    bordered
    size="md"
  />
</template>
```
