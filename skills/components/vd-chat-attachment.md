---
name: vd-chat-attachment
export: VdChatAttachment
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdChatAttachment

`import { VdChatAttachment } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `file` | `ChatFilePart \| undefined` | No | Structured file part (preferred). |
| `name` | `string \| undefined` | No | Flat props (alternative to `file`). |
| `mediaType` | `string \| undefined` | No | — |
| `url` | `string \| undefined` | No | — |
| `progress` | `number \| undefined` | No | Upload progress 0..1; omitted/1 means complete. |
| `removable` | `boolean \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `remove` | `—` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- File chip: media icon (image vs generic file), `name`, optional upload `progress` bar (0..1, rendered as an accessible `progressbar`), image thumbnail when `url` + image media type, and a remove button (`aria-label="Remove attachment"`) that emits `remove` when `removable`.
- Accepts either a `file` (`ChatFilePart`) or flat `name`/`mediaType`/`url`/`progress` props. Used for `file` parts in `VdChatMessage` and for picked files in `VdChatPrompt`.

## Minimal example

```vue
<template>
  <VdChatAttachment :file="{ type: 'file', name: 'spec.pdf', mediaType: 'application/pdf' }" @remove="remove" />
</template>
```
