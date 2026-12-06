---
name: vd-auth-card
export: VdAuthCard
docs: https://vd3.vanduo.dev/components/login.md
---

<!-- api:begin (generated — do not edit) -->
# VdAuthCard

`import { VdAuthCard } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `title` | `string \| undefined` | No | — |
| `glass` | `boolean \| undefined` | No | — |
| `elevated` | `boolean \| undefined` | No | — |
| `framed` | `boolean \| undefined` | No | — |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `brand` | `(((props: {}) => any) & ((props: {}) => any)) \| undefined` |
| `title` | `(((props: {}) => any) & ((props: {}) => any)) \| undefined` |
| `alert` | `(((props: {}) => any) & ((props: {}) => any)) \| undefined` |
| `default` | `(((props: {}) => any) & ((props: {}) => any)) \| undefined` |
| `footer` | `(((props: {}) => any) & ((props: {}) => any)) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Structural shell used by `VdLogin`, `VdSignUp`, and `VdForgotPassword`: with `framed: true` (default), it wraps a `VdCard` (`glass: true`, `elevated: true`) inside `VdCover` (`min="screen"`) and `VdCenter` (`max="fib-377"`).
- Pass `:framed="false"` when embedding auth UI inside an existing modal, drawer, or custom page grid; this omits `VdCover`, `VdCenter`, and `VdCard` and renders a plain `VdStack` (`.vd-auth`).
- Slots render in vertical stack order: `brand`, `title`, `alert`, `default`, `footer`. Supplying `#title` overrides the default `<h1 class="vd-auth-heading">{{ title }}</h1>`, and both are omitted if neither is provided.
- Pair `#alert` with `VdAlert` for auth errors/notices, and pass `:glass="false"` or `:elevated="false"` if placing over low-contrast backgrounds.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdAlert, VdAuthCard, VdButton, VdInput } from "@vanduo-oss/vd3";

const email = ref("");
const error = ref("");
</script>

<template>
  <VdAuthCard title="Sign in">
    <template v-if="error" #alert>
      <VdAlert variant="danger">{{ error }}</VdAlert>
    </template>
    <VdInput v-model="email" label="Email" type="email" />
    <template #footer>
      <VdButton type="submit" block>Continue</VdButton>
    </template>
  </VdAuthCard>
</template>
```
