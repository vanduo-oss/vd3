---
name: vd-box
export: VdBox
docs: https://vd3.vanduo.dev/components/primitives.md
---

<!-- api:begin (generated — do not edit) -->
# VdBox

`import { VdBox } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `as` | `keyof HTMLElementTagNameMap \| undefined` | No | — |
| `pad` | `Space \| undefined` | No | Fibonacci padding step (maps to `data-pad`). |
| `bg` | `Bg \| undefined` | No | Background surface (maps to `data-bg`). |
| `round` | `Round \| undefined` | No | Border radius step (maps to `data-round`). |
| `border` | `boolean \| undefined` | No | Show a 1px border (maps to `data-border`). |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Polymorphic padded surface primitive (`as` defaults to `"div"`) that renders `.vd-box` and translates props into `data-pad`, `data-bg`, `data-round`, and `data-border` attributes.
- `pad` defaults to `"fib-8"` and accepts `"0"` or Fibonacci steps (`"fib-1"` through `"fib-55"`). `bg`, `round`, and `border` are omitted from the DOM unless explicitly set (`border: false` leaves `data-border` unset).
- Use `VdBox` for lightweight token-padded containers; reach for `VdCard` when you need `header`/`footer` slots, `elevated`, `interactive`, or `glass` surfaces.

## Minimal example

```vue
<script setup lang="ts">
import { VdBox } from "@vanduo-oss/vd3";
</script>

<template>
  <VdBox as="section" pad="fib-13" bg="secondary" round="lg" border>
    Padded surface content
  </VdBox>
</template>
```
