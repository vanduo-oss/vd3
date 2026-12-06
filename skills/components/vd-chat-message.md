---
name: vd-chat-message
export: VdChatMessage
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdChatMessage

`import { VdChatMessage } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `message` | `ChatMessage` | Yes | — |
| `side` | `ChatMessageSide \| undefined` | No | Override the bubble side (default: user right, assistant left). |
| `variant` | `ChatMessageVariant \| undefined` | No | Bubble variant (default: user soft, assistant naked). |
| `avatar` | `ChatMessageAvatar \| undefined` | No | — |
| `actions` | `ChatMessageAction[] \| undefined` | No | Action buttons under the message; clicking emits `action`. |
| `compact` | `boolean \| undefined` | No | Compact style (no avatar/actions) — set automatically inside a compact VdChatPalette. |

## Emits

| Event | Payload |
| --- | --- |
| `action` | `payload: { action: ChatMessageAction; message: ChatMessage; }` |

## Slots

| Slot | Signature |
| --- | --- |
| `leading` | `((props: {}) => any) \| undefined` |
| `header` | `((props: { message: ChatMessage; }) => any) \| undefined` |
| `files` | `((props: { files: ChatFilePart[]; }) => any) \| undefined` |
| `content` | `((props: { message: ChatMessage; }) => any) \| undefined` |
| `part` | `((props: { part: ChatTextPart \| ChatReasoningPart \| ChatToolPart \| ChatSourcePart; message: ChatMessage; index: number; }) => any) \| undefined` |
| `actions` | `((props: { message: ChatMessage; }) => any) \| undefined` |

## Exported Types

- `ChatMessageSide`: `ChatMessageSide`
- `ChatMessageVariant`: `ChatMessageVariant`
- `ChatMessageAvatar`: `ChatMessageAvatar`
- `ChatMessageAction`: `ChatMessageAction`
<!-- api:end -->

## Usage & gotchas

- Bubble for one `ChatMessage`. Defaults by role: user → `side="right"` + `variant="soft"` (primary tint), assistant → `side="left"` + `variant="naked"`; override with `side` / `variant` (`naked | soft | outline | solid`).
- Default part rendering: `text` → `VdMarkdown`, `reasoning` → `VdChatReasoning`, `tool` → `VdChatTool`, `source` → link chip, `file` → `VdChatAttachment` row. Override per part with the `part` slot or the whole body with the `content` slot; `leading`, `header`, `files`, `actions` slots also exist.
- `actions` (`{ label, icon?, onClick?(message) }[]`) render as labelled icon buttons and also emit `action`. Actions reveal on hover/focus-within. `createdAt` renders as a `<time>`.
- `compact` hides avatar + actions; set automatically inside a compact `VdChatPalette`.

## Minimal example

```vue
<template>
  <VdChatMessage
    :message="message"
    :actions="[{ label: 'Copy', icon: 'copy', onClick: copy } ]"
  />
</template>
```
