---
name: vd-forgot-password
export: VdForgotPassword
docs: https://vd3.vanduo.dev/components/login.md
---

<!-- api:begin (generated — do not edit) -->
# VdForgotPassword

`import { VdForgotPassword } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `emailLabel` | `string \| undefined` | No | — |
| `submitLabel` | `string \| undefined` | No | — |
| `loading` | `boolean \| undefined` | No | — |
| `error` | `string \| undefined` | No | — |
| `message` | `string \| undefined` | No | — |
| `title` | `string \| undefined` | No | — |
| `glass` | `boolean \| undefined` | No | — |
| `elevated` | `boolean \| undefined` | No | — |
| `framed` | `boolean \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `submit` | `value: ForgotPasswordSubmit` |

## Slots

| Slot | Signature |
| --- | --- |
| `brand` | `((props: {}) => any) \| undefined` |
| `extra` | `((props: {}) => any) \| undefined` |
| `links` | `((props: {}) => any) \| undefined` |

## Exported Types

- `ForgotPasswordSubmit`: `ForgotPasswordSubmit`
<!-- api:end -->

## Usage & gotchas

- Wraps `VdAuthCard` with `framed`, `glass`, and `elevated` all defaulting to `true` (a full-screen `VdCover` + centered `VdCard`); pass `:framed="false"` when embedding inside a modal, drawer, or custom layout.
- Manages its own internal `email` state (native `type="email"`, `autocomplete="email"`, `required`) and emits `submit` with `{ email }` (`ForgotPasswordSubmit`) on form submit — there is no `v-model` for the email field.
- `error` renders a danger `VdAlert` and takes precedence over `message` (success `VdAlert`) if both are set.
- Use `#extra` for hidden inputs (such as CSRF tokens) inside `<form>`, `#brand` for a logo above the title, and `#links` for secondary navigation links in the card footer.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdForgotPassword, type ForgotPasswordSubmit } from "@vanduo-oss/vd3";

const loading = ref(false);
const error = ref("");
const message = ref("");

async function onSubmit({ email }: ForgotPasswordSubmit): Promise<void> {
  loading.value = true;
  error.value = "";
  message.value = `If an account exists for ${email}, a reset link was sent.`;
  loading.value = false;
}
</script>

<template>
  <VdForgotPassword
    :loading="loading"
    :error="error"
    :message="message"
    @submit="onSubmit"
  >
    <template #links>
      <a href="/login">Back to sign in</a>
    </template>
  </VdForgotPassword>
</template>
```
