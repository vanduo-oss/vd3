---
name: vd-custom-select
export: VdCustomSelect
docs: https://vd3.vanduo.dev/components/forms.md
---

<!-- api:begin (generated — do not edit) -->
# VdCustomSelect

`import { VdCustomSelect } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `string` | Yes | — |
| `options` | `readonly CustomSelectOption[]` | Yes | — |
| `id` | `string \| undefined` | No | — |
| `name` | `string \| undefined` | No | — |
| `placeholder` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: string` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Mirrors selection into a hidden `<select tabindex="-1" aria-hidden="true">` for native form submission (`id`/`name`), while exposing a `<button aria-haspopup="listbox">` and `[role="listbox"]` with `useId()`-backed `aria-activedescendant`.
- `modelValue` is required (`string`, e.g. `""`); when no option matches `modelValue`, the trigger displays `placeholder` (default `"Select..."`).
- Unlike `VdSelect`, `VdCustomSelect` has no `label` prop—pair it with an external `<label>` or `aria-label`, and note `CustomSelectOption` (`{ value, label, disabled? }`) is not re-exported from `@vanduo-oss/vd3`.
- Supports `Enter`/`Space`/`ArrowDown` to open, `ArrowUp`/`ArrowDown` (skipping `disabled` options), `Home`/`End`, `Escape`/outside-click to close, and 500ms prefix typeahead.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdCustomSelect } from "@vanduo-oss/vd3";

const country = ref("");
const options = [
  { value: "lt", label: "Lithuania" },
  { value: "lv", label: "Latvia" },
  { value: "ee", label: "Estonia", disabled: true },
];
</script>

<template>
  <label for="country" class="vd-form-label">Country</label>
  <VdCustomSelect
    id="country"
    v-model="country"
    name="country"
    :options="options"
    placeholder="Choose a country"
  />
</template>
```
