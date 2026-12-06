---
name: vd-toast-container
export: VdToastContainer
docs: https://vd3.vanduo.dev/components/toast.md
---

<!-- api:begin (generated — do not edit) -->
# VdToastContainer

`import { VdToastContainer } from "@vanduo-oss/vd3";`

## Props

None.

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Mount **once** near your app root (e.g. `App.vue`); it reads the global `useToastStore()` queue, teleports to `<body>`, and renders one `role="status"` `aria-live="polite"` container per active `ToastPosition`.
- Accepts no props, emits, or slots—push and dismiss notifications programmatically via `useToast()` or `useToastStore()`.
- **SSR caveat**: `useToastStore()` holds a module-scoped `reactive` array and `<Teleport to="body">` is client-only; never call `show()`/`success()`/`error()` during SSR or state will leak across requests.

## Minimal example

```vue
<script setup lang="ts">
import { VdToastContainer, useToast } from "@vanduo-oss/vd3";

const toast = useToast();
</script>

<template>
  <button type="button" @click="toast.success('Changes saved')">Save</button>
  <VdToastContainer />
</template>
```
