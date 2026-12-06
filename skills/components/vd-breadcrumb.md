---
name: vd-breadcrumb
export: VdBreadcrumb
docs: https://vd3.vanduo.dev/components/breadcrumb.md
---

<!-- api:begin (generated — do not edit) -->
# VdBreadcrumb

`import { VdBreadcrumb } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `items` | `BreadcrumbItem[] \| undefined` | No | — |
| `separator` | `Separator \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `ariaLabel` | `string \| undefined` | No | — |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `(() => unknown) \| undefined` |

## Exported Types

- `BreadcrumbItem`: `BreadcrumbItem`
<!-- api:end -->

## Usage & gotchas

- Markup-only `<nav class="vd-breadcrumbs" :aria-label="ariaLabel">` (default `"Breadcrumb"`) wrapping `<ol class="vd-breadcrumb">`; it installs no click or router listeners and renders standard `<a class="vd-breadcrumb-link" :href="item.href">`.
- Current page detection: if any item sets `current: true`, only those items receive `.vd-breadcrumb-current`, `aria-current="page"`, and plain text (no `<a>`); otherwise, the last item in `items` is automatically marked current.
- Providing a default slot replaces `items` rendering entirely inside `<ol>` — use this escape hatch for `<RouterLink>`, making sure to include `.vd-breadcrumb-item`, `.vd-breadcrumb-current`, and `aria-current="page"` yourself.
- `separator` defaults to `"slash"` (`"slash" | "chevron" | "arrow" | "dot" | "pipe"`); `size` is optional (`"sm" | "lg"`, omitted by default).

## Minimal example

```vue
<script setup lang="ts">
import { VdBreadcrumb, type BreadcrumbItem } from "@vanduo-oss/vd3";

const items: BreadcrumbItem[] = [
  { label: "Home", href: "/" },
  { label: "Components", href: "/components" },
  { label: "Breadcrumb" },
];
</script>

<template>
  <VdBreadcrumb :items="items" separator="chevron" />
</template>
```
