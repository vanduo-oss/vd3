---
name: vd-offcanvas
export: VdOffcanvas
docs: https://vd3.vanduo.dev/components/offcanvas.md
---

<!-- api:begin (generated — do not edit) -->
# VdOffcanvas

`import { VdOffcanvas } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | Yes | — |
| `placement` | `"left" \| "right" \| "bottom" \| "top" \| undefined` | No | — |
| `title` | `string \| undefined` | No | — |
| `closeOnBackdrop` | `boolean \| undefined` | No | — |
| `closeOnEsc` | `boolean \| undefined` | No | — |
| `animated` | `boolean \| undefined` | No | Whether slide animation is enabled (default true). |
| `duration` | `number \| undefined` | No | Custom duration in ms override. |

## Emits

| Event | Payload |
| --- | --- |
| `close` | `—` |
| `update:modelValue` | `value: boolean` |

## Slots

| Slot | Signature |
| --- | --- |
| `header` | `((props: {}) => any) \| undefined` |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Controlled via `v-model` (`modelValue` + `update:modelValue` / `close`); teleports its backdrop overlay and `<aside role="dialog" aria-modal="true">` to `<body>` and locks body scroll while open.
- Traps focus on open via `useFocusTrap`, restores focus to the trigger element after the leave transition, and honors `closeOnBackdrop` and `closeOnEsc` (both `true` by default).
- `placement` (`"right"` default, `"left"`, `"top"`, `"bottom"`) maps to `VdTransition` slide presets; disable or tune motion via `animated` and `duration`.
- The `<header class="vd-sidenav-header">` and built-in close button only render when `title` or `#header` is provided; pass `title` even with a custom `#header` so `aria-label` is descriptive instead of falling back to `"Off-canvas panel"`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdButton, VdOffcanvas } from "@vanduo-oss/vd3";

const open = ref(false);
</script>

<template>
  <VdButton @click="open = true">Filters</VdButton>

  <VdOffcanvas v-model="open" title="Filters" placement="right">
    <p>Filter controls go here.</p>
  </VdOffcanvas>
</template>
```
