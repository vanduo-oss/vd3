# AI Chat — Design

## Data model (AI-SDK-aligned, first-party)

`src/chat/types.ts` mirrors the Vercel AI SDK UI message shape so vd3 chat data
is structurally compatible with AI-SDK-shaped backends, without importing the
SDK:

```ts
type ChatRole = "system" | "user" | "assistant";
type ChatStatus = "ready" | "submitted" | "streaming" | "error";

type ChatPart =
  | { type: "text"; text: string }
  | { type: "reasoning"; text: string; state?: "streaming" | "done" }
  | { type: "tool"; tool: string; state: ChatToolState;
      args?: Record<string, unknown>; result?: unknown; error?: string }
  | { type: "file"; name: string; mediaType?: string; url?: string; progress?: number }
  | { type: "source"; url: string; title?: string };

interface ChatMessage {
  id: string;
  role: ChatRole;
  parts: ChatPart[];
  createdAt?: number;
  metadata?: Record<string, unknown>;
}
```

Helpers: `chatText(message)` concatenates text parts; `chatId(prefix)` generates
ids; `createTextMessage(role, text)` convenience constructor.

## `useChat` — headless, transport-agnostic

```ts
const chat = useChat({
  transport: async (messages, ctx) => {
    // ctx: { signal, onDelta(text), onPart(part), onFinish() }
    // any backend: fetch/SSE, WebSocket, on-device engine, local demo engine
  },
  initialMessages: [],
  onError: (err) => {},
});
chat.messages; chat.status; chat.error;
await chat.send("Hello");        // string or { parts }
chat.stop();                     // aborts via AbortController
await chat.regenerate();         // resends the last user turn
chat.setMessages([...]); chat.clear(); chat.remove(id);
```

State machine: `send()` pushes the user message, sets `submitted`, creates an
empty assistant message, sets `streaming`, then invokes the transport with the
full message list and a context. `ctx.onDelta(text)` appends to the assistant
message's last text part (creating one if the message has none); `ctx.onPart(p)`
appends a part; transport completion sets `ready`. Thrown errors / rejected
promises set `error`, store `error`, and call `onError`. `stop()` aborts the
`AbortController`; an `AbortError` resolves to `ready` (not `error`).
`regenerate()` drops trailing assistant messages back to the last user message
and resends it. The transport handle and AbortController live in plain closure
variables — never inside Vue `reactive()` (a Proxy breaks engine bindings; the
lesson carried over from the wwl/oolaflow chat UIs).

Status is a single `ref<ChatStatus>`; `messages` is a `ref<ChatMessage[]>`.
Mutations go through plain array ops on the ref value so watchers in components
(`VdChatMessages`) can follow part-level streaming via a computed signature
(message count + last message part count + last text length).

## Markdown — safe by construction

`src/chat/markdown.ts` exports `renderMarkdown(source, opts?)`:

- **Escape first**: raw HTML in the source is always escaped; only the
  renderer's own tags are emitted. (Same posture as the archived
  wwl-ai-chat `markdown.ts`.)
- Supported subset: ATX headings, paragraphs, fenced code blocks
  (```lang … ``` → highlighted with the existing `highlightCode`, `vd-tk-*`
  spans), inline code, `**bold**`, `*italic*`/`_italic_`, `~~strike~~`,
  `[label](url)` links, unordered/ordered lists (nested by 2-space indent),
  `>` blockquotes, `---` hr, and line breaks (single `\n` → `<br>`, chat-
  friendly; `breaks: false` gives strict GFM two-space semantics).
- Links: only `http:`, `https:`, `mailto:` after up to two rounds of
  `decodeURIComponent`; control/format chars, `&colon;`-style entities,
  backslashes and protocol-relative `//…` are rejected (label renders as
  text). Emitted links carry `rel="noopener noreferrer"`.
- Streaming-safe: an unclosed fence renders as a code block up to the current
  end; unclosed inline markup renders literally. Never throws on partial
  input.

`VdMarkdown` (`src/components/VdMarkdown.vue`) is the general-purpose component:
`source` prop, `breaks` prop (default `true`), renders
`<div class="vd-markdown" v-html="renderMarkdown(source, { breaks })">`.
`v-html` is used only with renderer output (the eslint guard targets script-side
`innerHTML` assignment only). Chat text parts default-render through it.

## Components

All markup uses `vd-chat-*` / `vd-markdown-*` classes defined in
`css/components/chat.css` (registered in `css/vd3.css`). Colors come from
existing tokens (`--vd-card-bg`, `--vd-border-color`, `--vd-color-primary`,
`--vd-text-primary/secondary`, surfaces), radius from `--vd-border-radius`,
and every transition duration from `var(--vd-duration-*)`. `prefers-reduced-
motion` / `data-motion="reduce|off"` disable typing-dot bounce, shimmer, and
scroll smoothness.

- **`VdChat`** — `<div class="vd-chat">` layout: `header` slot, default slot
  (messages region), `prompt` slot. Pure composition, no state.
- **`VdChatMessages`** — `<section class="vd-chat-messages" role="log"
  aria-live="polite" aria-label="Chat messages">` with inner scroll container.
  Props: `messages`, `status`, `user` / `assistant` (partial `VdChatMessage`
  props applied per role), `autoScroll` (default `true`), `scrollThreshold`
  (default 80px), `scrollButton` (default `true`; label overridable), `label`.
  Renders one `VdChatMessage` per message via the `message` slot (default
  renderer) and per-part via the `part` slot. On mount and whenever the
  message signature changes, if `autoScroll` and the user is within
  `scrollThreshold` of the bottom (or `shouldAutoScroll(el)` override returns
  true), scroll to bottom; otherwise reveal the scroll-to-bottom button
  (click → smooth scroll). When `status === "submitted"`, renders
  `VdChatTyping` in the `indicator` slot area (default indicator).
  Empty `messages` → `empty` slot (default: nothing; docs demo shows
  `VdEmptyState`). Scroll listener + resize handling run in `onMounted` with
  `onScopeDispose` cleanup.
- **`VdChatMessage`** — `<article class="vd-chat-message">` with
  `:data-side="side"` (default `role === "user" ? "right" : "left"`),
  `:data-variant="variant"` (default user `soft`, assistant `naked`;
  `naked | soft | outline | solid`), `is-compact`. Leading avatar (`avatar`
  prop `{ src?, icon?, alt? }` → `VdAvatar` / `VdIcon`), `header` slot
  (e.g. name + `<time>` from `createdAt`), body: file parts → `VdChatAttachment`
  row, then parts — `content` slot overrides all; otherwise `part` slot per
  part with defaults: `text` → `VdMarkdown`, `reasoning` → `VdChatReasoning`,
  `tool` → `VdChatTool`, `source` → link chip, `file` → `VdChatAttachment`.
  Actions row (`actions` prop: `{ label, icon?, onClick?(message) }[]` plus the
  `actions` slot): small ghost icon buttons with `aria-label` + `title`;
  built-in helpers exported for copy (`copyMessageText`) and retry are docs-
  side; the component just renders and emits `action` with
  `{ action, message }`. `compact` hides avatar+actions (used inside
  `VdChatPalette`).
- **`VdChatPrompt`** — `<form class="vd-chat-prompt">` containing: `header`
  slot (default: attachment chips row when `files` non-empty), autogrowing
  `<textarea class="vd-chat-prompt-input">` (`v-model` via `modelValue` +
  `update:modelValue`; `rows` default 1, `maxRows` default 8; height adjusts on
  input and on value change; Enter without Shift submits, Shift+Enter newline;
  `aria-label` from `label` prop or placeholder), `footer` slot (default:
  `tools` slot left — default attach button when `allowAttachments` — and
  `VdChatPromptSubmit` right). Props: `modelValue`, `status`, `placeholder`,
  `label`, `disabled`, `allowAttachments`, `accept`, `multiple`, `maxRows`,
  `submitOnEnter`. `v-model:files` (`File[]`). Emits `submit` with
  `{ text, files }` (clears the input only when the parent v-model updates —
  the component emits and the caller clears, but for convenience the component
  clears its internal draft when `submit` is emitted and `modelValue` is
  controlled: standard `v-model` contract — component emits
  `update:modelValue("")` on submit), `stop`, `reload` (re-emitted from the
  default submit button), `update:files`, `attach` (files chosen). Hidden
  `<input type="file">` triggered by the attach button.
- **`VdChatPromptSubmit`** — wraps `VdButton`: computed state from `status`:
  `ready` → send icon (`arrow-up`), label "Send", emits `submit`;
  `submitted` | `streaming` → stop icon (square), label "Stop", emits `stop`;
  `error` → retry icon (`arrow-clockwise`), label "Retry", emits `reload`.
  `loading` while `submitted`. Props: `status` (default `ready`), `disabled`,
  `variant`, `color`, `size`, `label` overrides. Emits `submit` / `stop` /
  `reload`.
- **`VdChatTyping`** — `<span class="vd-chat-typing" role="status">` with three
  `<i class="vd-chat-typing-dot">` (CSS bounce, staggered, disabled under
  reduced motion) + `<span class="vd-sr-only">{{ label }}</span>` (default
  "Assistant is typing").
- **`VdChatShimmer`** — `<span class="vd-chat-shimmer">` rendering `text`
  (default "Loading") with an animated gradient `background-clip: text`
  shimmer; suppressed under reduced motion.
- **`VdChatReasoning`** — collapsible block: `<div class="vd-chat-reasoning">`
  with a toggle `<button aria-expanded>` (chevron icon rotates; label
  "Thinking…" + optional elapsed `duration`), and a region containing
  `VdMarkdown` of `text`. Props: `text`, `state` (`streaming` auto-opens and
  keeps open; `done` leaves the user's last choice, default closed), `open`
  (v-model-ish via `update:open`), `label`, `duration`.
- **`VdChatTool`** — collapsible row: state icon (`spinner` while
  `input-streaming`/`input-available`, check on `output-available`, x on
  `output-error`), title = `tool` + status caption ("Running…", "Completed",
  "Failed"), expandable body with pretty-printed JSON of `args` / `result` /
  `error` in a `<pre class="vd-chat-tool-json">` highlighted as JSON via
  `highlightCode`. Auto-opens while running. Props: `tool`, `state`, `args`,
  `result`, `error`, `open`.
- **`VdChatAttachment`** — chip `<span class="vd-chat-attachment">`: media icon
  (image vs generic file by `mediaType`), `name`, optional progress bar
  (`progress` 0..1 → `VdProgress`-style bar) or `url` thumbnail for images,
  remove `<button aria-label="Remove attachment">` when `removable` (default
  true) → emits `remove`. Props: `file` (`ChatFilePart`) or flat `name` /
  `mediaType` / `url` / `progress`.
- **`VdChatPalette`** — embeds chat chrome in a surface:
  - `variant="modal"` (default): wraps content in `VdModal` (`open` →
    `v-model:open`, `title`, `size`, emits `close`).
  - `variant="drawer"`: wraps in `VdOffcanvas` (`placement` = `side` prop).
  - `variant="floating"`: fixed-position panel (`.vd-chat-palette-floating`)
    positioned by `pos` (`v-model:pos`) and sized by `size` (`v-model:size`);
    header is the drag handle (pointer drag, ignores interactive children);
    8 resize edges + a focusable `se` handle (arrow keys resize, Shift =
    larger step, `aria-label="Resize chat"`); all geometry goes through the
    pure functions in `src/chat/window.ts` clamped to the viewport with an 8px
    margin and min 280×320 / max 2400×2000 (the oolaflow-proven numbers);
    `persist` prop stores `{ pos, size }` under `vanduo-chat-<persist>` in
    localStorage (read in `onMounted`, written on drag/resize end, SSR-safe).
  - `compact` prop → provided via injection key to descendant
    `VdChatMessages`/`VdChatMessage` (smaller bubbles, no avatars/actions).
  - Slots: `header` (default: title + close button; close emits `update:open
    false` + `close`), default (chat content).

## Floating-window math (`src/chat/window.ts`)

Pure functions (unit-tested without DOM):

```ts
interface ChatWindowPoint { x: number; y: number }
interface ChatWindowSize { width: number; height: number }
interface ChatWindowBox extends ChatWindowPoint, ChatWindowSize {}
const CHAT_WINDOW_MIN_SIZE = { width: 280, height: 320 };
const CHAT_WINDOW_MAX_SIZE = { width: 2400, height: 2000 };
const CHAT_WINDOW_VIEWPORT_MARGIN = 8;
const DEFAULT_CHAT_WINDOW_POS = { x: 116, y: 80 };
const DEFAULT_CHAT_WINDOW_SIZE = { width: 420, height: 580 };
clampChatWindowPoint(x, y, vw, vh): ChatWindowPoint
clampChatWindowSize(w, h, vw, vh, x?, y?): ChatWindowSize
resizeChatWindowBox(dir, origin, { dx, dy }, vw, vh): { movedPos, pos, size }
// dir ∈ "n"|"s"|"e"|"w"|"nw"|"ne"|"sw"|"se"; w/n edges move pos so the
// opposite edge stays fixed, clamped so the box never leaves the viewport
// minus margin and never shrinks below MIN.
```

`useChatWindow` (`src/composables/useChatWindow.ts`) drives pointer interaction:
`startDrag(event)` (attaches `pointermove`/`pointerup`/`pointercancel` on
`window`, emits clamped pos), `startResize(dir, event)` (same, emits pos/size),
`handleKeydown(event)` on the `se` handle (arrows, step 24px, Shift 48px).
Only invoked from event handlers — SSR-safe; listeners removed on pointerup.

## Accessibility

- `VdChatMessages` region: `role="log"`, `aria-live="polite"`,
  `aria-label`; scroll-to-bottom button has `aria-label`.
- `VdChatPrompt` textarea has an accessible name; form submit on Enter;
  attach/remove buttons have labels; status changes are announced via
  `role="status"` on the typing indicator.
- Collapsibles (`VdChatReasoning`, `VdChatTool`) use `aria-expanded` +
  `aria-controls`; the resize handle is focusable with keyboard resize and an
  `aria-label`.
- Focus management: `VdChatPalette` modal/drawer reuse `VdModal` /
  `VdOffcanvas` focus trap + focus restore; floating close returns focus to
  the previously focused element.

## File layout

```
src/chat/types.ts            ChatRole/ChatStatus/ChatPart/ChatMessage/transport + helpers
src/chat/markdown.ts         renderMarkdown (safe) — imports highlightCode from ../highlight
src/chat/window.ts           pure window geometry (clamp/resize)
src/composables/useChat.ts
src/composables/useChatWindow.ts
src/components/VdMarkdown.vue
src/components/VdChat.vue
src/components/VdChatMessages.vue
src/components/VdChatMessage.vue
src/components/VdChatPrompt.vue
src/components/VdChatPromptSubmit.vue
src/components/VdChatTyping.vue
src/components/VdChatShimmer.vue
src/components/VdChatReasoning.vue
src/components/VdChatTool.vue
src/components/VdChatAttachment.vue
src/components/VdChatPalette.vue
css/components/chat.css      registered in css/vd3.css
tests/chat/{types,markdown,window}.spec.ts
tests/composables/{use-chat,use-chat-window}.spec.ts
tests/components/vd-{markdown,chat,chat-messages,chat-message,chat-prompt,
  chat-prompt-submit,chat-typing,chat-shimmer,chat-reasoning,chat-tool,
  chat-attachment,chat-palette}.spec.ts
```
