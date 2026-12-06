---
name: use-timepicker
export: useTimepicker
docs: https://vd3.vanduo.dev/components/timepicker.md
---

<!-- api:begin (generated — do not edit) -->
# useTimepicker

Module: `src/composables/useTimepicker.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `formatTimeSlot` | `(hours: number, minutes: number, is24h: boolean) => string` | 12h display for a 24h hour: `1:05 PM` style. |
| `buildTimeSlots` | `(is24h: boolean, step: number) => TimeSlot[]` | Build every slot for a day at the given minute `step`. |
| `parseTimeValue` | `(value: string) => { hours: number; minutes: number; } \| null` | Parse `HH:MM` or `h:MM AM/PM` into 24h `{ hours, minutes }`. |
| `snapMinutesToStep` | `(hours: number, minutes: number, step: number) => { hours: number; minutes: number; }` | Snap minutes to the nearest multiple of `step` (used by the Now button). |
| `useTimepicker` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => void` | — |

## Types

- `TimeSlot`: `TimeSlot` — Ports framework/js/components/timepicker.js — scans `root` for `[data-vd-timepicker]` inputs (and `[data-vd-timepicker-inline]` containers) and attaches a time-selection popup (12h/24h format, configurable minute step). The popup is appended to `document.body` (position:fixed) and anchored under the input — or rendered inline with `data-vd-timepicker-inline`. Two modes are supported: - `list` (default, 100% backward compatible): a scrollable single-column listbox of `step`-interval slots. - `columns` (`data-vd-timepicker-mode="columns"`): Hr / Min / (AM-PM) columns of selectable cell pills. An opt-in footer (`data-vd-timepicker-footer="true"`) adds Now / Clear buttons. Opens on focus, selects on click, closes on outside-click / Escape, repositions on scroll/resize, and flags closed popups with the `hidden` attribute. Fix-to-documented-intent: `timepicker:select` fires the documented `{ time, hours, minutes }` detail (the Vanilla JS fired `{ display, value }`, so the documented `event.detail.time/hours/minutes` were undefined).
<!-- api:end -->

## Usage & gotchas

- **Pre-render `.vd-timepicker-input-wrap` on `<input>` targets**: Scans `root.value` on `onMounted` (no-op when `window` is undefined) for `[data-vd-timepicker]` and `[data-vd-timepicker-inline]`. If an `<input>` is not already inside `.vd-timepicker-input-wrap`, `useTimepicker` creates the wrapper and reparents the `<input>`, moving a Vue-managed DOM node.
- **Popup portal & input mutability**: Popup pickers append `<div class="vd-timepicker-popup">` to `document.body` (`hidden` when closed, `.is-open` when open) and set `input.readOnly = true`, `autocomplete="off"`, and `aria-*` attributes. Use `[data-vd-timepicker-inline]` (on an `<input>` or container) to render inline instead of portaling.
- **Modes, formatting & footer**: Supports `list` mode (default `step` `30` min) and `data-vd-timepicker-mode="columns"` (default `step` `5` min), 12h or `data-vd-timepicker-format="24h"`, `data-vd-timepicker-step`, and `data-vd-timepicker-footer="true"` (`Now` / `Clear`).
- **Events & teardown**: Selecting emits bubbling `timepicker:select` (`detail: { time, hours, minutes }`) and `change`; clearing emits `timepicker:clear` and `change`. `onUnmounted` removes input, `document`, and `window` scroll/resize listeners and removes the generated popup node.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useTimepicker } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const selectedTime = ref("");

useTimepicker(root);

function onSelect(e: Event) {
  selectedTime.value = (e as CustomEvent<{ time: string }>).detail.time;
}
</script>

<template>
  <div ref="root" @timepicker:select="onSelect">
    <div class="vd-timepicker-input-wrap">
      <input
        type="text"
        class="vd-input"
        placeholder="Select time"
        data-vd-timepicker
        data-vd-timepicker-mode="columns"
        data-vd-timepicker-footer="true"
      />
    </div>
  </div>
</template>
```
