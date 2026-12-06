---
name: vd-chat-reasoning
export: VdChatReasoning
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdChatReasoning

`import { VdChatReasoning } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `text` | `string` | Yes | Reasoning / thinking text (Markdown-rendered). |
| `state` | `"done" \| "streaming" \| undefined` | No | "streaming" auto-opens the block; "done" leaves the user's choice. |
| `open` | `boolean \| undefined` | No | Controlled open state. |
| `label` | `string \| undefined` | No | — |
| `duration` | `number \| undefined` | No | Elapsed seconds while thinking, shown next to the label. |

## Emits

| Event | Payload |
| --- | --- |
| `update:open` | `value: boolean` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Collapsible "thinking" block; body renders `text` through `VdMarkdown`. While `state="streaming"` it is forced open; when `state` flips to `done"`, the user's last toggle choice applies (default closed). Controlled via `open` / `update:open`. Optional `duration` (seconds) shows next to the label when done.
- Used by default for `reasoning` parts in `VdChatMessage`.

## Minimal example

```vue
<template>
  <VdChatReasoning :text="reasoningText" :state="streaming ? 'streaming' : 'done'" />
</template>
```
