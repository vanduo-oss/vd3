---
name: vd-alert
export: VdAlert
docs: https://vd3.vanduo.dev/components/alert.md
---

<!-- api:begin (generated — do not edit) -->
# VdAlert

`import { VdAlert } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `variant` | `StatusVariant \| undefined` | No | — |
| `dismissible` | `boolean \| undefined` | No | — |
| `title` | `string \| undefined` | No | — |
| `animated` | `boolean \| undefined` | No | Whether dismiss animation is enabled (default true). |
| `duration` | `number \| undefined` | No | Custom duration in ms override. |

## Emits

| Event | Payload |
| --- | --- |
| `dismiss` | `—` |

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Renders `role="alert"` with a variant icon (`success`, `warning`, `danger`, `info` each map to a distinct icon; `primary` and `secondary` fall back to `info`). Use `"danger"`, not `"error"`, for error states.
- `dismissible` only emits `dismiss` — the component does not hide or unmount itself. Bind `v-if` in the parent and clear it on `@dismiss`.
- When `animated` is `true` (default) and Web Animations (`el.animate`) is available, clicking the dismiss button sets `is-dismissing`, disables the button, and waits until the exit animation finishes (`duration` or `233`ms / `89`ms reduced) before emitting `dismiss`.
- `title` renders as `<p class="vd-alert-title">` only when non-empty; put body copy or links in the default slot.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdAlert } from "@vanduo-oss/vd3";

const visible = ref(true);
</script>

<template>
  <VdAlert
    v-if="visible"
    variant="warning"
    title="Session expiring"
    dismissible
    @dismiss="visible = false"
  >
    Save your changes before signing out.
  </VdAlert>
</template>
```
