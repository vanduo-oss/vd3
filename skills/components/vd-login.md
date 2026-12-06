---
name: vd-login
export: VdLogin
docs: https://vd3.vanduo.dev/components/login.md
---

<!-- api:begin (generated — do not edit) -->
# VdLogin

`import { VdLogin } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `identifierType` | `"text" \| "email" \| undefined` | No | — |
| `identifierLabel` | `string \| undefined` | No | — |
| `passwordLabel` | `string \| undefined` | No | — |
| `submitLabel` | `string \| undefined` | No | — |
| `rememberLabel` | `string \| undefined` | No | — |
| `remember` | `boolean \| undefined` | No | — |
| `loading` | `boolean \| undefined` | No | — |
| `error` | `string \| undefined` | No | — |
| `message` | `string \| undefined` | No | — |
| `providers` | `readonly AuthProvider[] \| undefined` | No | — |
| `title` | `string \| undefined` | No | — |
| `glass` | `boolean \| undefined` | No | — |
| `elevated` | `boolean \| undefined` | No | — |
| `framed` | `boolean \| undefined` | No | — |
| `avatarSrc` | `string \| undefined` | No | — |
| `avatarInitials` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `submit` | `value: LoginSubmit` |
| `social` | `id: string` |

## Slots

| Slot | Signature |
| --- | --- |
| `brand` | `((props: {}) => any) \| undefined` |
| `extra` | `((props: {}) => any) \| undefined` |
| `links` | `((props: {}) => any) \| undefined` |

## Exported Types

- `AuthProvider`: `AuthProvider`
- `LoginSubmit`: `LoginSubmit`
<!-- api:end -->

## Usage & gotchas

- Wraps `VdAuthCard` with `framed`, `glass`, and `elevated` all defaulting to `true`; pass `:framed="false"` when embedding inside a modal or custom page shell.
- Owns its internal `identifier`, `password`, and `rememberMe` state and emits `submit` with `LoginSubmit` (`{ identifier, password, remember }`). Sets `autocomplete="email"` for `identifierType="email"` (default), `"username"` for `"text"`, and `autocomplete="current-password"` with `reveal-password` on the password field.
- `providers` renders ghost social buttons (`type="button"`) under an `"or"` `VdSeparator` and emits `social` with `provider.id` without submitting the form; `error` renders a danger `VdAlert` and takes precedence over `message` (success `VdAlert`).
- Pass `avatarSrc` or `avatarInitials` to render a `VdAvatar` in `#brand`, or supply `#brand`, `#extra` (inside `<form>`), and `#links` (footer) slots directly.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import {
  VdLogin,
  type AuthProvider,
  type LoginSubmit,
} from "@vanduo-oss/vd3";

const loading = ref(false);
const error = ref("");
const providers: AuthProvider[] = [
  { id: "github", label: "Continue with GitHub" },
];

function onSubmit(payload: LoginSubmit): void {
  loading.value = true;
  error.value = "";
  console.log("login", payload.identifier, payload.remember);
  loading.value = false;
}

function onSocial(id: string): void {
  console.log("oauth", id);
}
</script>

<template>
  <VdLogin
    :loading="loading"
    :error="error"
    :providers="providers"
    @submit="onSubmit"
    @social="onSocial"
  >
    <template #links>
      <a href="/forgot-password">Forgot password?</a>
    </template>
  </VdLogin>
</template>
```
