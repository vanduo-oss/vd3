---
name: use-datepicker
export: useDatepicker
docs: https://vd3.vanduo.dev/components/datepicker.md
---

<!-- api:begin (generated — do not edit) -->
# useDatepicker

Module: `src/composables/useDatepicker.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `parseDateFromFormat` | `(value: string, format: string) => Date \| null` | — |
| `parseDateValue` | `(value: string, format: string) => Date \| null` | Parse `value` against `format`, falling back to the Date constructor. |
| `formatDate` | `(d: Date, format: string) => string` | — |
| `addDays` | `(d: Date, n: number) => Date` | — |
| `parseYmdLocal` | `(ymd: string \| null) => Date \| null` | — |
| `isDateDisabled` | `(d: Date, min: Date \| null, max: Date \| null) => boolean` | True when `d` (local day) falls outside the [min, max] bounds. |
| `useDatepicker` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | — |
| `DAYS` | `string[]` | — |
| `MONTHS` | `string[]` | — |
| `dateKey` | `(d: Date) => string` | — |
| `addMonthsClamped` | `(d: Date, n: number) => Date` | — |

## Types

- `DateRangeValue`: `DateRangeValue` — `update:modelValue` payload shape for range pickers.
<!-- api:end -->

## Usage & gotchas

- Scans `root` once inside `onMounted` (SSR-safe via `typeof window === "undefined"` guard) for `[data-vd-datepicker]` inputs and `[data-vd-datepicker-inline]` containers; dynamically mounted inputs after mount are not auto-discovered.
- Pre-wrap popup inputs in `<div class="vd-suggest-wrapper">` in your template so `useDatepicker` does not reparent Vue-managed DOM nodes when inserting `.vd-datepicker-input-wrap` and the calendar trigger icon.
- Configure behavior with attributes on the host element: `data-vd-datepicker-inline`, `data-vd-datepicker-range`, `data-vd-datepicker-footer="true"`, `data-vd-datepicker-format` (default `"YYYY-MM-DD"`), `data-vd-datepicker-min`, and `data-vd-datepicker-max` (`YYYY-MM-DD`).
- Dispatches bubbling `datepicker:select` (`{ date, formatted }` or `{ start, end, formatted }` in range mode), `datepicker:clear`, and native `change` events on the input (or inline container); popup mode appends `.vd-datepicker-popup` (`role="dialog"`) to `document.body`.
- `onUnmounted` removes all input, popup, `document`, and `window` listeners and calls `popup.remove()`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useDatepicker } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const selected = ref("");
useDatepicker(root);

function onSelect(e: Event) {
  const detail = (e as CustomEvent<{ formatted: string }>).detail;
  selected.value = detail.formatted;
}
</script>

<template>
  <div ref="root">
    <div class="vd-suggest-wrapper">
      <input
        type="text"
        class="vd-input"
        placeholder="YYYY-MM-DD"
        data-vd-datepicker
        data-vd-datepicker-footer="true"
        @datepicker:select="onSelect"
      />
    </div>
  </div>
</template>
```
