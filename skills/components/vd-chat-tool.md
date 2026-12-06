---
name: vd-chat-tool
export: VdChatTool
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdChatTool

`import { VdChatTool } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `tool` | `string` | Yes | Tool name, e.g. "web_search". |
| `state` | `ChatToolState \| undefined` | No | — |
| `args` | `Record<string, unknown> \| undefined` | No | — |
| `result` | `unknown` | No | — |
| `error` | `string \| undefined` | No | — |
| `open` | `boolean \| undefined` | No | Controlled open state. |

## Emits

| Event | Payload |
| --- | --- |
| `update:open` | `value: boolean` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Collapsible tool-invocation row: spinner while `input-streaming`/`input-available`, check on `output-available`, warning on `output-error`; caption says what is happening. Body shows pretty-printed JSON of `args`/`result`/`error` highlighted via `highlightCode`. Auto-opens while running, collapses on terminal states (unless `open` is controlled).
- Used by default for `tool` parts in `VdChatMessage`.

## Minimal example

```vue
<template>
  <VdChatTool tool="web_search" state="output-available" :result="{ hits: 3 }" />
</template>
```
