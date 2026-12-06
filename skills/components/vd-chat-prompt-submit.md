---
name: vd-chat-prompt-submit
export: VdChatPromptSubmit
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdChatPromptSubmit

`import { VdChatPromptSubmit } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `status` | `ChatStatus \| undefined` | No | Chat status drives the button: ready → send, submitted/streaming → stop, error → retry. |
| `disabled` | `boolean \| undefined` | No | — |
| `variant` | `StatusVariant \| undefined` | No | — |
| `size` | `"sm" \| "md" \| "lg" \| undefined` | No | — |
| `label` | `string \| undefined` | No | Accessible label (also the tooltip). |

## Emits

| Event | Payload |
| --- | --- |
| `stop` | `—` |
| `submit` | `—` |
| `reload` | `—` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Status-aware submit button wrapping `VdButton` (`icon circle`): `ready` → arrow-up "Send" emits `submit`; `submitted`/`streaming` → square "Stop" emits `stop`; `error` → "Retry" emits `reload`. Deliberately NOT loading-disabled while submitted/streaming so stop stays clickable.
- Usually placed inside `VdChatPrompt` (default footer or `footer` slot) — bind `:status` from `useChat()`.

## Minimal example

```vue
<template>
  <VdChatPromptSubmit :status="status" @submit="send" @stop="stop" @reload="regenerate" />
</template>
```
