---
name: vd-chat-shimmer
export: VdChatShimmer
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdChatShimmer

`import { VdChatShimmer } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `text` | `string \| undefined` | No | — |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Animated gradient text for streaming/loading placeholders. `text` defaults to "Loading". Shimmer disabled under reduced motion (falls back to muted text).

## Minimal example

```vue
<template>
  <VdChatShimmer text="Composing answer" />
</template>
```
