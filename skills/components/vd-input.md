---
name: vd-input
export: VdInput
docs: https://vd3.vanduo.dev/components/forms.md
---

<!-- api:begin (generated — do not edit) -->
# VdInput

`import { VdInput } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `string \| number` | Yes | — |
| `type` | `string \| undefined` | No | — |
| `label` | `string \| undefined` | No | Field label rendered above the input. |
| `hint` | `string \| undefined` | No | Helper text below the input (hidden when `error` is set). |
| `error` | `string \| undefined` | No | Error message; its presence also styles the input as `danger`. |
| `prefix` | `string \| undefined` | No | Static text/symbol before the input (e.g. a currency sign). |
| `suffix` | `string \| undefined` | No | Static text/symbol after the input (e.g. a unit). |
| `placeholder` | `string \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `variant` | `Variant \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |
| `readonly` | `boolean \| undefined` | No | — |
| `required` | `boolean \| undefined` | No | — |
| `name` | `string \| undefined` | No | — |
| `id` | `string \| undefined` | No | — |
| `minlength` | `number \| undefined` | No | — |
| `maxlength` | `number \| undefined` | No | — |
| `min` | `string \| number \| undefined` | No | — |
| `max` | `string \| number \| undefined` | No | — |
| `step` | `string \| number \| undefined` | No | — |
| `pattern` | `string \| undefined` | No | — |
| `autocomplete` | `string \| undefined` | No | — |
| `inputmode` | `"none" \| "search" \| "text" \| "decimal" \| "numeric" \| "tel" \| "email" \| "url" \| undefined` | No | — |
| `enterkeyhint` | `"search" \| "enter" \| "done" \| "go" \| "next" \| "previous" \| "send" \| undefined` | No | — |
| `autocapitalize` | `string \| undefined` | No | — |
| `spellcheck` | `boolean \| undefined` | No | — |
| `revealPassword` | `boolean \| undefined` | No | Show a type=button that toggles password visibility. Ignored unless type is password. |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: string \| number` |
| `blur` | `event: FocusEvent` |
| `focus` | `event: FocusEvent` |

## Slots

| Slot | Signature |
| --- | --- |
| `prefix` | `((props: {}) => any) \| undefined` |
| `suffix` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- `v-model` emits a `number` when `type="number"` and the value is non-empty, and a `string` otherwise (including `""` when a number input is cleared).
- `error` overrides both `hint` and `variant`: it hides `hint`, applies `.vd-input-danger`, sets `aria-invalid="true"`, and links `aria-describedby` to `${id || name || autoId}-error`.
- `revealPassword` renders a `type="button"` toggle in the suffix area with `aria-pressed` and `"Show password"` / `"Hide password"` labels; it is ignored unless `type="password"`.
- When `type` is `"password"` or `"email"`, `spellcheck` defaults to `false` and `autocapitalize` defaults to `"none"` unless explicitly passed.
- Supports both `prefix`/`suffix` string props and `#prefix`/`#suffix` slots; when `revealPassword` is enabled, the reveal button renders alongside the suffix.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdInput } from "@vanduo-oss/vd3";

const email = ref("");
const password = ref("");
</script>

<template>
  <VdInput
    v-model="email"
    type="email"
    label="Email"
    placeholder="you@example.com"
    required
  />
  <VdInput
    v-model="password"
    type="password"
    label="Password"
    hint="At least 8 characters"
    reveal-password
  />
</template>
```
