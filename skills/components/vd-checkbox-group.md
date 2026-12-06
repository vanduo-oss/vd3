---
name: vd-checkbox-group
export: VdCheckboxGroup
docs: https://vd3.vanduo.dev/components/forms.md
---

<!-- api:begin (generated — do not edit) -->
# VdCheckboxGroup

`import { VdCheckboxGroup } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `options` | `readonly CheckOption[]` | Yes | — |
| `modelValue` | `readonly string[]` | Yes | — |
| `name` | `string` | Yes | — |
| `inline` | `boolean \| undefined` | No | — |
| `size` | `"sm" \| "md" \| "lg" \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: string[]` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Renders a `role="group"` container of `<input type="checkbox">` + `<label>` pairs with `id="${name}-${opt.value}"`; keep `name` unique per group and `opt.value` unique within `options` so label `for`/`id` pairings do not collide.
- `modelValue` is `readonly string[]` of selected values; checking or unchecking emits a new `string[]` via `update:modelValue` (works directly with `v-model`).
- `disabled` disables the entire group, while `opt.disabled` disables only that option.
- `inline` applies horizontal layout classes on both the group wrapper (`.vd-form-check-group-inline`) and each item (`.vd-form-check-inline`).

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdCheckboxGroup } from "@vanduo-oss/vd3";

const channels = ref<string[]>(["email"]);
const options = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push", disabled: true },
];
</script>

<template>
  <VdCheckboxGroup
    v-model="channels"
    name="notifications"
    :options="options"
    inline
  />
</template>
```
