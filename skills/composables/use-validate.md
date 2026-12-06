---
name: use-validate
export: useValidate
docs: https://vd3.vanduo.dev/components/form-validation.md
---

<!-- api:begin (generated — do not edit) -->
# useValidate

Module: `src/composables/useValidate.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useValidate` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>, options?: UseValidateOptions \| undefined) => UseValidateReturn` | Reproduces `framework/js/components/validate.js` in Vue: scans `root` (including the root element itself, matching the vanilla `queryAll`) for `[data-vd-validate]` / `.vd-validate` forms and wires declarative validation — pipe-separated rules on `data-vd-rules` with `:`-joined params (first failing rule wins), custom `data-vd-msg-<rule>` messages with `{0}` substitution, modes `blur` (default) / `input` / `submit` from `data-vd-validate-mode` with the documented per-field override (blur mode revalidates on input once a field is marked), field state via `is-valid` / `is-invalid` + `aria-invalid`, a generated `.vd-validate-error` (`role="alert"`, linked by `aria-describedby`), and a submit gate that validates all fields, focuses the first invalid one, prevents submission when invalid, and always dispatches `validate:submit` with `{ valid }`. Field listeners are delegated to the form (`focusout`/`input`), so fields added or re-rendered by Vue after mount are validated without re-wiring. The returned controller and the `options` argument are optional vd3 extensions — `useValidate(root)` behaves exactly like the old shim. |

## Types

- `ValidateRule`: `ValidateRule` — A rule validator: receives the field value and the (possibly empty) rule parameter.
- `ValidateMode`: `ValidateMode` — Validation trigger modes, mirroring `data-vd-validate-mode`.
- `UseValidateOptions`: `UseValidateOptions`
- `UseValidateReturn`: `UseValidateReturn`
<!-- api:end -->

## Usage & gotchas

- **Form & field resolution**: Scans `root.value` (including `root.value` itself) on `onMounted` for `[data-vd-validate]` or `.vd-validate` forms. Fields carry `data-vd-rules` (pipe-separated, e.g. `required|min:3|email`); if `data-vd-rules` sits on a wrapper like `.vd-form-group` (e.g. `<VdInput>`), `useValidate` resolves the inner `input`/`select`/`textarea`.
- **Built-in rules, modes & custom messages**: Built-ins are `required`, `email`, `url`, `number`, `min`, `max`, `minVal`, `maxVal`, `pattern` (capped at 100 chars), and `match` (resolves `#id` then `[name]`), extensible via `options.rules` or `addRule()`. Modes (`data-vd-validate-mode` on form/field or `options.mode`) are `"blur"` (default; revalidates on `input` once marked), `"input"`, and `"submit"`; override messages with `data-vd-msg-<rule>` (`{0}` param substitution).
- **DOM classes, error element & submit event**: Sets `is-valid` / `is-invalid` and `aria-invalid`, appends `<div class="vd-validate-error" role="alert">` inside `.vd-form-group` (or `parentElement`) linked via `aria-describedby`, prevents invalid form submission while focusing the first `.is-invalid` field, and always dispatches bubbling `validate:submit` (`{ valid }`).
- **Dynamic fields & teardown**: `focusout`/`input` listeners are delegated per form so dynamic fields work automatically; call `refresh()` only for newly added `<form>` elements. `errors` is a reactive map keyed by `name` → `id` → `field-<n>`. `onUnmounted` removes listeners, clears validation classes/ARIA attributes, and removes generated `.vd-validate-error` elements.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useValidate } from "@vanduo-oss/vd3";

const formEl = ref<HTMLElement | null>(null);
const { errors, reset } = useValidate(formEl, { mode: "blur" });

function onValidatedSubmit(e: Event) {
  const { valid } = (e as CustomEvent<{ valid: boolean }>).detail;
  if (valid) {
    // handle valid submission
  }
}
</script>

<template>
  <form ref="formEl" data-vd-validate @validate:submit="onValidatedSubmit">
    <div class="vd-form-group">
      <input
        name="email"
        type="email"
        class="vd-input"
        data-vd-rules="required|email"
        data-vd-msg-required="Email is required"
      />
    </div>
    <button type="submit" class="vd-btn">Submit</button>
    <button type="button" @click="reset">Reset</button>
    <p v-if="errors.email">{{ errors.email }}</p>
  </form>
</template>
```
