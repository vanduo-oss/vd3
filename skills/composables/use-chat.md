---
name: use-chat
export: useChat
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# useChat

Module: `src/composables/useChat.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useChat` | `(options: UseChatOptions) => UseChatReturn` | Headless, transport-agnostic chat state machine. UI-agnostic — pair with `VdChatMessages` / `VdChatPrompt` or any custom chrome. The transport and abort controller live in plain closure variables (never in reactive state) so engine handles are not proxied. |

## Types

- `UseChatOptions`: `UseChatOptions`
- `UseChatReturn`: `UseChatReturn`
<!-- api:end -->

## Usage & gotchas

- Headless, transport-agnostic chat state machine: `messages`, `status` (`ready|submitted|streaming|error`), `error`, `send(text | { parts })`, `stop()`, `regenerate()`, `setMessages()`, `clear()`, `remove(id)`. Pair with `VdChatMessages`/`VdChatPrompt`.
- `transport(messages, ctx)` is YOUR backend hook (fetch/SSE, WebSocket, on-device engine, local demo engine): stream via `ctx.onDelta(text)` / `ctx.onPart(part)`; `ctx.signal` aborts on `stop()`. Async iterables of `string | ChatPart` also work. Sends are queued, never interleaved.
- Data model is AI-SDK-aligned (`ChatMessage { id, role, parts[] }`, typed parts `text|reasoning|tool|file|source`) — AI-SDK-shaped payloads drop in structurally, without importing the SDK.
- The transport handle and AbortController live in plain closures, never in reactive state — keep engine handles out of Vue proxies.
- Abort settles to `ready` without setting `error`; real failures set `status="error"`, populate `error`, tag the assistant message's `metadata.error`, and call `onError`.

## Minimal example

```ts
import { useChat } from "@vanduo-oss/vd3";

const chat = useChat({
  transport: async (messages, ctx) => {
    const res = await fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ messages }),
      signal: ctx.signal,
    });
    const reader = res.body!.getReader();
    const dec = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      ctx.onDelta(dec.decode(value, { stream: true }));
    }
  },
});

await chat.send("Hello");
chat.stop();        // abort in-flight
await chat.regenerate();
```
