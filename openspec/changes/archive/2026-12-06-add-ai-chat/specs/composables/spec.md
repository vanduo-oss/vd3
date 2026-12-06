# composables

## ADDED Requirements

### Requirement: use-chat

vd3 SHALL provide `useChat(options)`, a headless, transport-agnostic chat state
machine. `options.transport` SHALL be a function
`(messages: ChatMessage[], ctx: ChatTransportContext) => void | Promise<void>`
where `ctx` exposes `signal: AbortSignal`, `onDelta(text: string)`,
`onPart(part: ChatPart)`, and `onFinish()`. The returned object SHALL expose
`messages` (ref of `ChatMessage[]`), `status` (ref of `ChatStatus`), `error`
(ref of `Error | null`), `send(input: string | { parts: ChatPart[] })`,
`stop()`, `regenerate()`, `setMessages(messages)`, `clear()`, and
`remove(id)`.

`send()` SHALL append a user message, set status `submitted`, append an empty
assistant message, set status `streaming`, and invoke the transport with the
message list; `ctx.onDelta` SHALL append text to the assistant message's last
text part (creating one if needed), `ctx.onPart` SHALL append parts, and
transport completion SHALL set status `ready`. A rejected transport or thrown
error SHALL set status `error`, store the error in `error`, and call
`options.onError`. `stop()` SHALL abort the transport via the `AbortSignal`;
aborts SHALL settle to status `ready` without setting `error`. `regenerate()`
SHALL remove trailing assistant messages back to the last user message and
resend that user turn. The transport and abort controller SHALL be held in
plain closure variables, never inside Vue reactive proxies.

#### Scenario: full send lifecycle

- **GIVEN** `useChat` with a transport that calls `onDelta("Hello")` then
  `onDelta(" world")` and returns
- **WHEN** `await send("Hi")` runs
- **THEN** `messages` SHALL contain the user message and one assistant message
  whose text part reads "Hello world"
- **AND** the final `status` SHALL be `"ready"`

#### Scenario: status transitions

- **GIVEN** a transport that records `status` whenever `onDelta` fires
- **WHEN** `send("Hi")` is in flight
- **THEN** the status at transport start SHALL be `"streaming"`

#### Scenario: stop aborts cleanly

- **GIVEN** a transport that never resolves unless its signal aborts
- **WHEN** `stop()` is called mid-flight
- **THEN** the transport SHALL observe `signal.aborted === true`
- **AND** the final status SHALL be `"ready"` with `error` null

#### Scenario: transport failure sets error status

- **GIVEN** a transport that throws
- **WHEN** `send("Hi")` runs
- **THEN** `status` SHALL be `"error"`, `error` SHALL hold the thrown error, and
  `onError` SHALL have been called

#### Scenario: regenerate resends the last user turn

- **GIVEN** a completed conversation of user/assistant messages
- **WHEN** `regenerate()` runs
- **THEN** the trailing assistant message SHALL be replaced by a new assistant
  message from a fresh transport call containing the same last user text

### Requirement: use-chat-window

vd3 SHALL provide `useChatWindow(options)` driving a draggable, resizable
floating chat window. `options` SHALL accept `getBox()` returning the current
`ChatWindowBox`, `onPos(pos)`, `onSize(size)`, and an optional `viewport()`
(default `window.innerWidth/innerHeight`). It SHALL return `startDrag(event)`,
`startResize(dir, event)`, and `handleKeydown(event)` (arrows resize by 24px,
Shift by 48px). Pointer handlers SHALL listen on `window` for
`pointermove` / `pointerup` / `pointercancel` and remove them on release; all
emitted geometry SHALL pass through `clampChatWindowPoint` /
`clampChatWindowSize` / `resizeChatWindowBox` from `src/chat/window.ts`.

#### Scenario: drag emits clamped positions

- **GIVEN** `getBox()` returning `{ x: 100, y: 100, width: 420, height: 580 }`
  in a 1280×800 viewport
- **WHEN** `startDrag` begins and a `pointermove` of dx=-500, dy=-500 occurs
- **THEN** `onPos` SHALL have been called with x=8, y=8 (viewport margin)

#### Scenario: east resize grows width within bounds

- **GIVEN** the same box
- **WHEN** `startResize("se", …)` moves by dx=200, dy=100
- **THEN** `onSize` SHALL emit `{ width: 620, height: 680 }`
- **AND WHEN** dragged beyond the viewport
- **THEN** the size SHALL be clamped to viewport minus margin

#### Scenario: keyboard step sizes

- **GIVEN** `handleKeydown` with ArrowRight
- **THEN** width SHALL grow by 24
- **AND WHEN** ArrowRight with Shift
- **THEN** width SHALL grow by 48
