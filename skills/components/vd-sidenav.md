---
name: vd-sidenav
export: VdSidenav
docs: https://vd3.vanduo.dev/components/sidenav.md
---

<!-- api:begin (generated — do not edit) -->
# VdSidenav

`import { VdSidenav } from "@vanduo-oss/vd3";`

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
| `footer` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Teleports both the backdrop overlay and `<aside role="dialog" aria-modal="true">` to `body` when `modelValue` is `true`, activating a focus trap, reference-counted body scroll lock, and focus restoration when closed.
- The `<header class="vd-sidenav-header">` (including the built-in close button) renders only when `title` or `#header` is provided; if you omit both, include a close control inside `#default` or rely on backdrop/`Escape` dismissal, and note `aria-label` falls back to `"Side navigation"` when `title` is empty.
- Clicking the backdrop (`closeOnBackdrop`, default `true`) or pressing `Escape` (`closeOnEsc`, default `true`) emits both `update:modelValue` (`false`) and `close`.
- `placement` defaults to `"left"` and maps `"left" | "right" | "top" | "bottom"` to matching `VdTransition` slide presets (configurable via `animated` and `duration`).

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdButton, VdSidenav, VdStack } from "@vanduo-oss/vd3";

const open = ref(false);
</script>

<template>
  <VdButton @click="open = true">Open menu</VdButton>

  <VdSidenav v-model="open" title="Navigation" placement="left">
    <VdStack gap="fib-5">
      <a href="#overview">Overview</a>
      <a href="#settings">Settings</a>
    </VdStack>
    <template #footer>
      <VdButton variant="secondary" @click="open = false">Close</VdButton>
    </template>
  </VdSidenav>
</template>
```
