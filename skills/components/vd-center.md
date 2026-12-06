---
name: vd-center
export: VdCenter
docs: https://vd3.vanduo.dev/components/primitives.md
---

<!-- api:begin (generated — do not edit) -->
# VdCenter

`import { VdCenter } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `as` | `keyof HTMLElementTagNameMap \| undefined` | No | — |
| `max` | `Max \| undefined` | No | Max content width (maps to `data-max`). |
| `axis` | `Axis \| undefined` | No | Also center children along an axis (maps to `data-axis`). |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Constrains horizontal measure (`max` maps to `data-max`, defaulting to `"fib-610"`; also accepts `"fib-377"` and `"fib-987"`) and centers the container via `.vd-center`.
- `axis` (`"both" | "horizontal" | "vertical"`) is omitted unless specified (`data-axis` undefined); set it only when children inside `.vd-center` should also be centered along an axis.
- Polymorphic via `as` (`"div"` by default) so you can render `<main>` or `<section>` landmarks directly without an extra wrapper element.

## Minimal example

```vue
<script setup lang="ts">
import { VdCenter } from "@vanduo-oss/vd3";
</script>

<template>
  <VdCenter as="main" max="fib-987">
    <h1>Documentation</h1>
    <p>Centered reading column constrained to 987px.</p>
  </VdCenter>
</template>
```
