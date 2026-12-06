---
name: vd-checkbox
export: VdCheckbox
docs: https://vd3.vanduo.dev/components/forms.md
---

<!-- api:begin (generated — do not edit) -->
# VdCheckbox

`import { VdCheckbox } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | Yes | — |
| `label` | `string \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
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

- Single boolean `v-model` (`modelValue: boolean`) control emitting `update:modelValue` with the native checkbox's `checked` state.
- Input `id` (and matching `<label :for>`) resolves in order `id || name || useId()`; if multiple `VdCheckbox` instances share a `name`, pass distinct `id` props so labels target the right input.
- Default slot content overrides the `label` prop, which is handy for rich labels containing inline links.
- `size="md"` is the default and omits any size class; `"sm"` and `"lg"` add `.vd-form-check-sm` / `.vd-form-check-lg`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdCheckbox } from "@vanduo-oss/vd3";

const agreed = ref(false);
</script>

<template>
  <VdCheckbox v-model="agreed" id="accept-terms">
    I agree to the <a href="/terms">Terms of Service</a>
  </VdCheckbox>
</template>
```
