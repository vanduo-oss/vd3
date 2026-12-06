---
name: vd-radio-group
export: VdRadioGroup
docs: https://vd3.vanduo.dev/components/forms.md
---

<!-- api:begin (generated — do not edit) -->
# VdRadioGroup

`import { VdRadioGroup } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `options` | `readonly VdRadioOption<T>[]` | Yes | — |
| `modelValue` | `T` | Yes | — |
| `name` | `string` | Yes | — |
| `inline` | `boolean \| undefined` | No | — |
| `size` | `"sm" \| "md" \| "lg" \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: T` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Generic over `T extends string`: `options` (`readonly VdRadioOption<T>[]`) and `modelValue` (`T`) share the same string union, and each option accepts `value`, `label`, `disabled?`, and `icon?` (Phosphor icon name rendered via `VdIcon`).
- `name` is required and used for both `<input type="radio" :name>` grouping and element IDs (`${name}-${opt.value}`), so keep `name` unique per group and `opt.value` unique within `options`.
- Sets `role="radiogroup"` on the wrapper; pass `inline` to apply `.vd-form-radio-group-inline` and `.vd-form-radio-inline` for horizontal layouts.
- Use `VdCheckboxGroup` for multi-select choices or `VdSelect` / `VdCustomSelect` when the option list is long.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdRadioGroup } from "@vanduo-oss/vd3";

type Plan = "monthly" | "annual";

const plan = ref<Plan>("monthly");
const options = [
  { value: "monthly", label: "Monthly" },
  { value: "annual", label: "Annual" },
] as const;
</script>

<template>
  <VdRadioGroup v-model="plan" :options="options" name="billing-plan" inline />
</template>
```
