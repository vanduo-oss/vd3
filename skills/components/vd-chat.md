---
name: vd-chat
export: VdChat
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdChat

`import { VdChat } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `compact` | `boolean \| undefined` | No | Compact density (smaller paddings) — also set by a compact VdChatPalette. |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `header` | `((props: {}) => any) \| undefined` |
| `default` | `((props: {}) => any) \| undefined` |
| `prompt` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Pure layout wrapper: `header` slot, default slot (messages region), `prompt` slot (composer). Compose `VdChatMessages` + `VdChatPrompt` inside it; `VdChat` owns no chat state — use `useChat()` in the parent and pass `messages`/`status` down.
- `compact` shrinks paddings; a compact `VdChatPalette` propagates compactness automatically via provide/inject.

## Minimal example

```vue
<script setup lang="ts">
import { VdChat, VdChatMessages, VdChatPrompt, useChat } from "@vanduo-oss/vd3";

const chat = useChat({ transport: async (_m, ctx) => ctx.onDelta("Hi!") });
</script>

<template>
  <VdChat style="height: 480px">
    <template #header>Assistant</template>
    <VdChatMessages :messages="chat.messages.value" :status="chat.status.value" />
    <template #prompt>
      <VdChatPrompt v-model="text" :status="chat.status.value" @submit="chat.send($event.text)" />
    </template>
  </VdChat>
</template>
```
