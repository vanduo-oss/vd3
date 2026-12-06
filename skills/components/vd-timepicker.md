---
name: vd-timepicker
export: VdTimepicker
docs: https://vd3.vanduo.dev/components/timepicker.md
---

<!-- api:begin (generated — do not edit) -->
# VdTimepicker

`import { VdTimepicker } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `string \| undefined` | No | — |
| `format` | `"12h" \| "24h" \| undefined` | No | — |
| `mode` | `"columns" \| "list" \| undefined` | No | — |
| `step` | `number \| undefined` | No | — |
| `inline` | `boolean \| undefined` | No | — |
| `clearable` | `boolean \| undefined` | No | — |
| `showFooter` | `boolean \| undefined` | No | — |
| `label` | `string \| undefined` | No | — |
| `placeholder` | `string \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |
| `name` | `string \| undefined` | No | — |
| `id` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `select` | `payload: { time: string; hours: number; minutes: number; }` |
| `update:modelValue` | `value: string` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Renders a `readonly` combobox `<input>` whose popup teleports to `<body>` once mounted (`ready` guard for SSR); pass `inline` to omit the input and render the picker inline.
- `mode="columns"` (default) shows Hour/Minute(/Period) columns with a default `step` of `5` minutes and stays open as cells are clicked; `mode="list"` shows a single scrollable slot list with a default `step` of `30` minutes and closes on selection.
- `modelValue` parses `"HH:mm"` or `"h:mm AM/PM"` strings and emits formatted `"12h"` or `"24h"` strings on `update:modelValue` (plus `{ time, hours, minutes }` on `select`).
- When `clearable` is `true` (default), the footer secondary button reads `"Clear"` and resets `modelValue`; when `:clearable="false"`, it reads `"Done"` and closes the popup.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdTimepicker } from "@vanduo-oss/vd3";

const time = ref("09:30");
</script>

<template>
  <VdTimepicker
    v-model="time"
    label="Start time"
    format="24h"
    :step="15"
  />
</template>
```
