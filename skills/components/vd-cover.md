---
name: vd-cover
export: VdCover
docs: https://vd3.vanduo.dev/components/primitives.md
---

<!-- api:begin (generated — do not edit) -->
# VdCover

`import { VdCover } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `as` | `keyof HTMLElementTagNameMap \| undefined` | No | — |
| `min` | `Min \| undefined` | No | Minimum height (maps to `data-min`). |
| `gap` | `Gap \| undefined` | No | Gap between centered children (maps to `data-gap`). |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Renders a flex-column container (`justify-content: center`) whose `min` height defaults to `"fib-610"` (`610px`); pass `"screen"` (`100vh`), `"half"` (`50vh`), or `"fib-987"` (`987px`) for taller or viewport-sized hero regions.
- `gap` (`"fib-3"` through `"fib-34"`) is omitted unless specified, so set `gap` or compose `VdStack` inside the default slot to space multiple children.
- Use `as` (default `"div"`) to render a semantic landmark such as `"section"` or `"header"` without adding an extra wrapper element.

## Minimal example

```vue
<script setup lang="ts">
import { VdButton, VdCover } from "@vanduo-oss/vd3";
</script>

<template>
  <VdCover as="section" min="half" gap="fib-13">
    <h1>Build with Vanduo</h1>
    <p>Composable primitives with Fibonacci spacing.</p>
    <div>
      <VdButton variant="primary">Get started</VdButton>
    </div>
  </VdCover>
</template>
```
