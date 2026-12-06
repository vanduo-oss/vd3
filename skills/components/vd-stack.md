---
name: vd-stack
export: VdStack
docs: https://vd3.vanduo.dev/components/primitives.md
---

<!-- api:begin (generated — do not edit) -->
# VdStack

`import { VdStack } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `gap` | `Space \| undefined` | No | Fibonacci gap between stacked children (maps to `data-gap`). |
| `as` | `keyof HTMLElementTagNameMap \| undefined` | No | — |
| `align` | `Align \| undefined` | No | Cross-axis alignment (maps to `data-align`). |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Vertical spacing primitive (`class="vd-stack"`) controlled via `data-gap` using the Fibonacci scale (`"0"`, `"fib-1"`, `"fib-2"`, `"fib-3"`, `"fib-5"`, `"fib-8"`, `"fib-13"`, `"fib-21"`, `"fib-34"`, `"fib-55"`; default `"fib-8"`) and optional `data-align` (`"start" | "center" | "end" | "stretch"`).
- Polymorphic via `as` (any `keyof HTMLElementTagNameMap`, default `"div"`), such as `as="ul"` with `<li>` children or `as="section"` for landmarks.
- Only handles vertical stacking—pair with `VdInline`, `VdFlexDeck`, or `VdSwitcher` for horizontal layouts, and nest inside `VdBox` or `VdCard` for padded containers.

## Minimal example

```vue
<script setup lang="ts">
import { VdButton, VdInput, VdStack } from "@vanduo-oss/vd3";
import { ref } from "vue";

const email = ref("");
</script>

<template>
  <VdStack as="section" gap="fib-13" align="stretch">
    <VdInput v-model="email" label="Email" type="email" />
    <VdButton>Continue</VdButton>
  </VdStack>
</template>
```
