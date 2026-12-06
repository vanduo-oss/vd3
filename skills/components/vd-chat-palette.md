---
name: vd-chat-palette
export: VdChatPalette
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdChatPalette

`import { VdChatPalette } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | Yes | Controlled visibility (v-model:open). |
| `variant` | `ChatPaletteVariant \| undefined` | No | Surface: modal (default), drawer, or a draggable/resizable floating window. |
| `title` | `string \| undefined` | No | — |
| `size` | `ModalSize \| undefined` | No | Modal size (variant="modal"). |
| `side` | `"left" \| "right" \| undefined` | No | Drawer placement (variant="drawer"). |
| `pos` | `ChatWindowPoint \| undefined` | No | Floating window position (v-model:pos). |
| `windowSize` | `ChatWindowSize \| undefined` | No | Floating window size (v-model:windowSize). |
| `persist` | `string \| undefined` | No | Persist floating geometry under the `vanduo-chat-<persist>` localStorage key. |
| `compact` | `boolean \| undefined` | No | Compact messages inside the palette. |
| `draggable` | `boolean \| undefined` | No | Disable dragging (floating). |
| `resizable` | `boolean \| undefined` | No | Disable resizing (floating). |

## Emits

| Event | Payload |
| --- | --- |
| `close` | `—` |
| `update:open` | `value: boolean` |
| `update:pos` | `pos: ChatWindowPoint` |
| `update:windowSize` | `size: ChatWindowSize` |

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `(((props: {}) => any) & ((props: {}) => any) & ((props: {}) => any)) \| undefined` |
| `header` | `((props: {}) => any) \| undefined` |

## Exported Types

- `ChatPaletteVariant`: `ChatPaletteVariant`
<!-- api:end -->

## Usage & gotchas

- Embeds a chat in a surface: `variant="modal"` (default, via `VdModal`), `"drawer"` (via `VdOffcanvas`, `side` → placement), or `"floating"` — a fixed-position, draggable, resizable window. Visibility via `v-model:open`; `close` emitted on dismissal.
- Floating: `v-model:pos` / `v-model:windowSize` control geometry; the header is the drag handle (interactive children are ignored); 8 resize edges + a focusable `se` handle (arrows resize 24px, Shift 48px, `aria-label="Resize chat"`). Geometry is clamped to the viewport (8px margin, min 280×320, max 2400×2000) via the pure helpers in `src/chat/window.ts`. `persist="name"` stores `{ pos, size }` under the `vanduo-chat-name` localStorage key (client-only).
- `compact` propagates to descendant `VdChatMessages`/`VdChatMessage` (smaller bubbles, no avatars/actions). Default header slot = title + close button; override with the `header` slot.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdChatPalette } from "@vanduo-oss/vd3";
const open = ref(true);
</script>

<template>
  <VdChatPalette v-model:open="open" variant="floating" title="Assistant" persist="home">
    <!-- VdChatMessages + VdChatPrompt here -->
  </VdChatPalette>
</template>
```
