---
name: vd-chat-typing
export: VdChatTyping
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdChatTyping

`import { VdChatTyping } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `label` | `string \| undefined` | No | Screen-reader announcement (also the visible tooltip-less fallback). |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Three-dot typing indicator with `role="status"` and a screen-reader-only `label` (default "Assistant is typing"). Rendered by `VdChatMessages` while `status="submitted"` (override via its `indicator` slot). Dot animation disabled under `prefers-reduced-motion` / `data-motion="reduce|off"`.

## Minimal example

```vue
<template>
  <VdChatTyping label="Assistant is typing" />
</template>
```
