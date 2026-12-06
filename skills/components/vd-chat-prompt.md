---
name: vd-chat-prompt
export: VdChatPrompt
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdChatPrompt

`import { VdChatPrompt } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `string` | Yes | — |
| `status` | `ChatStatus \| undefined` | No | Chat status forwarded to the default submit button. |
| `placeholder` | `string \| undefined` | No | — |
| `label` | `string \| undefined` | No | Accessible name of the textarea. |
| `disabled` | `boolean \| undefined` | No | — |
| `allowAttachments` | `boolean \| undefined` | No | Show the attach button and accept files (v-model:files). |
| `accept` | `string \| undefined` | No | — |
| `multiple` | `boolean \| undefined` | No | — |
| `rows` | `number \| undefined` | No | — |
| `maxRows` | `number \| undefined` | No | Autogrow up to this many rows (default 8). |
| `submitOnEnter` | `boolean \| undefined` | No | Enter submits, Shift+Enter inserts a newline (default true). |
| `files` | `File[] \| undefined` | No | Picked attachments (v-model:files). |

## Emits

| Event | Payload |
| --- | --- |
| `stop` | `—` |
| `update:modelValue` | `value: string` |
| `submit` | `payload: { text: string; files: File[]; }` |
| `reload` | `—` |
| `update:files` | `files: File[]` |
| `attach` | `files: File[]` |

## Slots

| Slot | Signature |
| --- | --- |
| `header` | `((props: { files: File[]; }) => any) \| undefined` |
| `tools` | `((props: {}) => any) \| undefined` |
| `footer` | `((props: { status: ChatStatus; }) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Composer form: autogrowing textarea (`rows` → `maxRows`), `v-model` string, `v-model:files` for attachments. Enter submits, Shift+Enter newline (`submitOnEnter: false` to disable). Emits `submit` with `{ text, files }` and clears the draft; re-emits `stop` / `reload` from the default submit button.
- Default footer = `tools` slot (attach button when `allowAttachments`) + `VdChatPromptSubmit`. Replace the whole footer with the `footer` slot. Attachment chips render in the `header` slot (default when `files` non-empty); image files get object-URL previews (revoked on remove/unmount).
- The textarea has an accessible name via `label` (defaults to "Chat message").

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdChatPrompt } from "@vanduo-oss/vd3";

const text = ref("");
const onSubmit = ({ text }: { text: string }) => console.log(text);
</script>

<template>
  <VdChatPrompt v-model="text" status="ready" allow-attachments @submit="onSubmit" />
</template>
```
