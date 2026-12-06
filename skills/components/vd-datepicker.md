---
name: vd-datepicker
export: VdDatepicker
docs: https://vd3.vanduo.dev/components/datepicker.md
---

<!-- api:begin (generated — do not edit) -->
# VdDatepicker

`import { VdDatepicker } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `string \| DateRangeValue \| undefined` | No | — |
| `range` | `boolean \| undefined` | No | — |
| `inline` | `boolean \| undefined` | No | — |
| `format` | `string \| undefined` | No | — |
| `min` | `string \| undefined` | No | — |
| `max` | `string \| undefined` | No | — |
| `label` | `string \| undefined` | No | — |
| `placeholder` | `string \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |
| `clearable` | `boolean \| undefined` | No | — |
| `showFooter` | `boolean \| undefined` | No | — |
| `name` | `string \| undefined` | No | — |
| `id` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `select` | `payload: { date?: Date \| undefined; start?: Date \| undefined; end?: Date \| undefined; formatted: string; }` |
| `update:modelValue` | `value: string \| DateRangeValue` |

## Slots

None.

## Exported Types

- `DateRangeValue`: `DateRangeValue`
<!-- api:end -->

## Usage & gotchas

- In popup mode (default), the `<input>` is `readonly` (`role="combobox"`) and `.vd-datepicker-popup` teleports to `document.body` after mount (`onMounted` SSR guard); set `inline` to render the calendar in-flow without an input or Teleport.
- In single mode `modelValue` is a formatted `string` (`format` defaults to `"YYYY-MM-DD"`); with `range`, `modelValue` is a `DateRangeValue` (`{ start, end }`) and only emits `update:modelValue` / `select` once both bounds are chosen (auto-swapping if end precedes start).
- `min` and `max` must always be `"YYYY-MM-DD"` strings (`parseYmdLocal`), even when `format` uses another display pattern; days and header navigation stepping outside `[min, max]` are disabled.
- Supports drilling through days → months → years via the header title button, full arrow/`Home`/`End`/`PageUp`/`PageDown` grid navigation, `Escape` to close without reopening on focus, and `showFooter` (`Today` / `Clear`) + `clearable` (both default `true`).

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdDatepicker } from "@vanduo-oss/vd3";

const date = ref("2026-07-15");
</script>

<template>
  <VdDatepicker
    v-model="date"
    label="Event date"
    placeholder="YYYY-MM-DD"
    min="2026-01-01"
    max="2026-12-31"
  />
</template>
```
