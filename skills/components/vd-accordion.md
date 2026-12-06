---
name: vd-accordion
export: VdAccordion
docs: https://vd3.vanduo.dev/components/accordion.md
---

<!-- api:begin (generated — do not edit) -->
# VdAccordion

`import { VdAccordion } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `items` | `Item[]` | Yes | — |
| `modelValue` | `string \| string[]` | Yes | — |
| `exclusive` | `boolean \| undefined` | No | — |
| `animated` | `boolean \| undefined` | No | Whether unfold/collapse animations are enabled (default true). |
| `duration` | `number \| undefined` | No | Explicit duration in ms. If omitted, uses adaptive Fibonacci duration. |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: string \| string[]` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- `modelValue` shape depends on `exclusive`: pass `string[]` (open item IDs) in default multi-open mode, or a `string` (the active `item.id`, or `""` when all panels are closed) when `exclusive` is `true`.
- Keep every `item.id` unique on the page: headers bind `aria-controls="vd-accordion-panel-<id>"` to `role="region"` panels, and panels remain in the DOM with `v-show` inside `VdExpandTransition`.
- Provide rich panel markup via per-item named slots (`#[item.id]="{ item }"`), which override the plain `item.content` string fallback.
- `animated` defaults to `true` with adaptive Fibonacci height timing (`duration` overrides it in ms); `useReducedMotion` automatically switches to an opacity fade or disables motion.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdAccordion } from "@vanduo-oss/vd3";

const active = ref("shipping");
const items = [
  { id: "shipping", title: "Shipping", content: "Ships within 2 business days." },
  { id: "returns", title: "Returns", content: "30-day return window." },
];
</script>

<template>
  <VdAccordion v-model="active" :items="items" exclusive />
</template>
```
