---
name: use-chat-window
export: useChatWindow
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# useChatWindow

Module: `src/composables/useChatWindow.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useChatWindow` | `(options: UseChatWindowOptions) => UseChatWindowReturn` | Pointer/keyboard driver for a draggable, resizable floating chat window. All geometry goes through the pure helpers in `src/chat/window.ts`, clamped to the viewport. Listeners attach to `window` only for the gesture duration, so the composable is SSR-safe (call handlers from event handlers only). |

## Types

- `UseChatWindowOptions`: `UseChatWindowOptions`
- `UseChatWindowReturn`: `UseChatWindowReturn`
<!-- api:end -->

## Usage & gotchas

- Pointer/keyboard driver for a draggable + resizable floating window (used by `VdChatPalette variant="floating"`). `startDrag(event)` on the header, `startResize(dir, event)` on edges, `handleKeydown(event)` on the focusable handle (arrows 24px, Shift 48px). All geometry is clamped through the pure helpers (`clampChatWindowPoint`, `clampChatWindowSize`, `resizeChatWindowBox` from the package root).
- Listeners attach to `window` only for the gesture duration; call the handlers from event handlers only (SSR-safe). Non-primary buttons are ignored.

## Minimal example

```ts
import { useChatWindow } from "@vanduo-oss/vd3";

const win = useChatWindow({
  getBox: () => ({ x: 100, y: 100, width: 420, height: 580 }),
  onPos: (pos) => console.log(pos),
  onSize: (size) => console.log(size),
});
// <header @pointerdown="win.startDrag">…</header>
// <div data-resize-dir="se" @pointerdown="win.startResize('se', $event)" @keydown="win.handleKeydown" />
```
