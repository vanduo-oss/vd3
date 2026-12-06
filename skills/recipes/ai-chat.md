---
name: recipe-ai-chat
export: VdChat, VdChatMessages, VdChatPrompt, useChat
docs: https://vd3.vanduo.dev/components/chat.md
---

# Recipe: AI Chat

Compose `VdChat` (layout) + `VdChatMessages` (scrollable `role="log"` list with auto-scroll, typing indicator, per-role overrides) + `VdChatPrompt` (autogrowing composer with status-aware submit), driven by the headless, transport-agnostic `useChat()` state machine. The recipe's transport is a mock that streams words with a delay — replace it with `fetch`/SSE, WebSocket, or an on-device engine; stream via `ctx.onDelta(text)` / `ctx.onPart(part)`, abort via `ctx.signal` (`chat.stop()`), retry via `chat.regenerate()`.

- Full SFC recipe: [recipes/ai-chat.vue](../../recipes/ai-chat.vue)
- Component skills: [vd-chat.md](../components/vd-chat.md), [vd-chat-messages.md](../components/vd-chat-messages.md), [vd-chat-prompt.md](../components/vd-chat-prompt.md)
- Composable skill: [use-chat.md](../composables/use-chat.md)
- For modal/drawer/floating embedding (incl. draggable resizable window): [vd-chat-palette.md](../components/vd-chat-palette.md)
