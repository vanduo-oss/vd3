---
name: vd-switch
export: VdSwitch
docs: https://vd3.vanduo.dev/components/switch.md
---

<!-- api:begin (generated — do not edit) -->
# VdSwitch

`import { VdSwitch } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | Yes | — |
| `label` | `string \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `variant` | `Variant \| undefined` | No | — |
| `name` | `string \| undefined` | No | — |
| `id` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: boolean` |

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Renders `<label class="vd-form-switch">` wrapping `<input type="checkbox" role="switch">`, wiring `for`/`id` via `id || name || useId()`; `modelValue` is a required `boolean` (unlike multi-value checkbox arrays).
- The `default` slot overrides the `label` prop inside `.vd-form-switch-label`, allowing custom inline markup while keeping the whole label clickable.
- `size` (`"sm" | "md" | "lg"`, default `"md"`) and `variant` (`"primary" | "secondary" | "success" | "warning" | "danger" | "info"`, default `"primary"`) only add modifier classes for non-default values.
- Use `VdCheckbox` / `VdCheckboxGroup` for standard form checkboxes or `VdRadioGroup` for mutually exclusive selections.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdSwitch } from "@vanduo-oss/vd3";

const notifications = ref(true);
</script>

<template>
  <VdSwitch
    v-model="notifications"
    label="Email notifications"
    variant="success"
  />
</template>
```
