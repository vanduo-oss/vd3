---
name: vd-tabs
export: VdTabs
docs: https://vd3.vanduo.dev/components/tabs.md
---

<!-- api:begin (generated — do not edit) -->
# VdTabs

`import { VdTabs } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `tabs` | `Tab[]` | Yes | — |
| `modelValue` | `string` | Yes | — |
| `stable` | `boolean \| undefined` | No | Stack named `#panel-<id>` panes in a single CSS Grid cell (`.vd-tabs-stable`) so tab height stays pinned to the tallest pane immediately on render. |
| `animated` | `boolean \| undefined` | No | Whether panel switch animation is enabled (default true). |
| `duration` | `number \| undefined` | No | Custom duration in ms override. |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: string` |

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
| `[`panel-${string}`]` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Supports two panel modes: named `#panel-<id>` slots (all panes stay mounted with `inert` on inactive panes) or a single `#default` slot (swapped via `<VdTransition name="fade" mode="out-in">` keyed by `modelValue`).
- Pass `stable` with named `#panel-<id>` slots to stack panes in a single CSS Grid cell (`.vd-tabs-stable`) so container height stays pinned to the tallest pane; `stable` has no effect with `#default`, and `animated`/`duration` only apply to `#default`.
- Includes full WAI-ARIA `tablist`/`tab`/`tabpanel` wiring with `useId()`, roving `tabindex`, and wrapping `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard navigation that moves focus.
- Note that `tabs` is `{ id: string; label: string }[]` with no `disabled` field; `select()` only emits `update:modelValue` when clicking a non-active tab.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdTabs } from "@vanduo-oss/vd3";

const active = ref("general");
const tabs = [
  { id: "general", label: "General" },
  { id: "billing", label: "Billing" },
];
</script>

<template>
  <VdTabs v-model="active" :tabs="tabs" stable>
    <template #panel-general>General settings</template>
    <template #panel-billing>Billing details</template>
  </VdTabs>
</template>
```
