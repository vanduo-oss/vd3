---
name: vd-chat-messages
export: VdChatMessages
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdChatMessages

`import { VdChatMessages } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `messages` | `ChatMessage[]` | Yes | — |
| `status` | `ChatStatus \| undefined` | No | Drives the typing indicator (shown while "submitted"). |
| `user` | `ChatRoleMessageProps \| undefined` | No | Overrides for user messages. |
| `assistant` | `ChatRoleMessageProps \| undefined` | No | Overrides for assistant messages. |
| `autoScroll` | `boolean \| undefined` | No | Follow new content automatically while near the bottom (default true). |
| `scrollThreshold` | `number \| undefined` | No | Pixels from the bottom that still count as "at the bottom" (default 80). |
| `scrollButton` | `boolean \| undefined` | No | Show the scroll-to-bottom button when scrolled up (default true). |
| `scrollButtonLabel` | `string \| undefined` | No | — |
| `label` | `string \| undefined` | No | Accessible name of the log region. |
| `shouldAutoScroll` | `((el: HTMLElement) => boolean) \| undefined` | No | Optional override deciding whether to auto-scroll for the element. |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `empty` | `((props: {}) => any) \| undefined` |
| `message` | `((props: { key: string; message: ChatMessage; index: number; }) => any) \| undefined` |
| `part` | `((props: { part: ChatTextPart \| ChatReasoningPart \| ChatToolPart \| ChatSourcePart; message: ChatMessage; index: number; }) => any) \| undefined` |
| `leading` | `((props: {}) => any) \| undefined` |
| `header` | `((props: { message: ChatMessage; }) => any) \| undefined` |
| `content` | `((props: { message: ChatMessage; }) => any) \| undefined` |
| `actions` | `((props: { message: ChatMessage; }) => any) \| undefined` |
| `indicator` | `((props: {}) => any) \| undefined` |

## Exported Types

- `ChatRoleMessageProps`: `ChatRoleMessageProps`
<!-- api:end -->

## Usage & gotchas

- Scroll region with `role="log"` + `aria-live="polite"`. Scrolls to bottom on mount and follows streaming while the user is within `scrollThreshold` (80px) of the bottom; when scrolled up, a scroll-to-bottom button appears (`scrollButton` prop). Override the decision with `shouldAutoScroll(el)`.
- `status="submitted"` (or `streaming` with an empty trailing assistant message) renders the `indicator` slot — default `VdChatTyping`.
- Per-role overrides: `user` / `assistant` props are spread onto each `VdChatMessage` (side, variant, avatar, actions…). Custom rendering: `message` slot (whole message) and `part` slot (per part; parts the slot doesn't handle fall back to defaults inside `VdChatMessage`).
- Empty list renders the `empty` slot.

## Minimal example

```vue
<template>
  <VdChatMessages
    :messages="messages"
    :status="status"
    :assistant="{ avatar: { icon: 'bot' } }"
    style="height: 400px"
  />
</template>
```
