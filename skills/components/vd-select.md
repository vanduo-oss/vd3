---
name: vd-select
export: VdSelect
docs: https://vd3.vanduo.dev/components/forms.md
---

<!-- api:begin (generated — do not edit) -->
# VdSelect

`import { VdSelect } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `T` | Yes | — |
| `options` | `readonly VdSelectOption<T>[]` | Yes | — |
| `name` | `string \| undefined` | No | — |
| `id` | `string \| undefined` | No | — |
| `placeholder` | `string \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |
| `required` | `boolean \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: T` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Single-root native `<select class="vd-input">` generic over `T extends string`; fallthrough attributes (classes, `aria-*`, `data-*`) attach directly to `<select>`.
- When `placeholder` is set, renders a disabled `<option value="">` first—start `modelValue` at `""` (included in `T` when typed strictly) so the placeholder appears selected before a choice is made.
- Renders no `<label>` element; pair it with an external `<label :for>` matching `id || name`, or pass `aria-label`.
- Use `VdCustomSelect` when you need searchable filtering, custom option templates, or non-native dropdown styling.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdSelect } from "@vanduo-oss/vd3";

const country = ref<"" | "us" | "ca" | "de">("");
const options = [
  { value: "us", label: "United States" },
  { value: "ca", label: "Canada" },
  { value: "de", label: "Germany" },
] as const;
</script>

<template>
  <label for="country" class="vd-form-label">Country</label>
  <VdSelect
    id="country"
    v-model="country"
    :options="options"
    placeholder="Choose a country"
  />
</template>
```
