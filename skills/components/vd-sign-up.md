---
name: vd-sign-up
export: VdSignUp
docs: https://vd3.vanduo.dev/components/login.md
---

<!-- api:begin (generated — do not edit) -->
# VdSignUp

`import { VdSignUp } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `nameLabel` | `string \| undefined` | No | — |
| `emailLabel` | `string \| undefined` | No | — |
| `passwordLabel` | `string \| undefined` | No | — |
| `confirmLabel` | `string \| undefined` | No | — |
| `termsLabel` | `string \| undefined` | No | — |
| `submitLabel` | `string \| undefined` | No | — |
| `loading` | `boolean \| undefined` | No | — |
| `error` | `string \| undefined` | No | — |
| `message` | `string \| undefined` | No | — |
| `title` | `string \| undefined` | No | — |
| `glass` | `boolean \| undefined` | No | — |
| `elevated` | `boolean \| undefined` | No | — |
| `framed` | `boolean \| undefined` | No | — |
| `avatarSrc` | `string \| undefined` | No | — |
| `avatarInitials` | `string \| undefined` | No | — |
| `requireTerms` | `boolean \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `submit` | `value: SignUpSubmit` |

## Slots

| Slot | Signature |
| --- | --- |
| `brand` | `((props: {}) => any) \| undefined` |
| `extra` | `((props: {}) => any) \| undefined` |
| `links` | `((props: {}) => any) \| undefined` |

## Exported Types

- `SignUpSubmit`: `SignUpSubmit`
<!-- api:end -->

## Usage & gotchas

- Owns all input state internally (`name`, `email`, `password`, `confirm`, `terms`) and validates on submit before emitting `submit` (`SignUpSubmit`: `{ name, email, password, terms }` with `name` and `email` trimmed)—checking required fields, email format, password match, and `requireTerms` (default `true`).
- Pass API feedback and request state back via `error` (danger `VdAlert`), `message` (success `VdAlert`), and `loading` (puts the submit `VdButton` into loading state).
- Wraps `VdAuthCard` (`glass`, `elevated`, and `framed` all default to `true`), with `autocomplete="new-password"` and `reveal-password` enabled on both password inputs.
- `#brand` only renders when `avatarSrc`, `avatarInitials`, or a custom `#brand` slot is provided; use `#extra` for additional form inputs at the top of `<form>` and `#links` for footer links (such as a link to `VdLogin`).

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdSignUp, type SignUpSubmit } from "@vanduo-oss/vd3";

const loading = ref(false);
const error = ref("");

const handleSignUp = (payload: SignUpSubmit) => {
  loading.value = true;
  error.value = "";
  console.log(payload.email, payload.terms);
};
</script>

<template>
  <VdSignUp :loading="loading" :error="error" @submit="handleSignUp">
    <template #links>
      <a href="/login">Already have an account? Sign in</a>
    </template>
  </VdSignUp>
</template>
```
