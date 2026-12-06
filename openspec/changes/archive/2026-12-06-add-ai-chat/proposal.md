# AI Chat component family for the AI era

## Why

vd3 v2 is the major release line and AI chat is the defining interface pattern of
this era. Every major UI library ships a chat family aligned to the Vercel AI
SDK UI standard (`UIMessage` with typed `parts`, `status` of
`ready | submitted | streaming | error`): Nuxt UI (`ChatMessages`,
`ChatMessage`, `ChatPrompt`, `ChatPromptSubmit`, `ChatAttachment`,
`ChatReasoning`, `ChatTool`, `ChatShimmer`, `ChatPalette`), Vercel/shadcn AI
Elements (`Conversation`, `Message`, `PromptInput`, `Reasoning`, `Sources`, …).
vd3 currently has nothing in this space; the archived Weekend Web Labs /
oolaflow projects hand-rolled 2000-line chat UIs on top of vd3 1.x primitives
because the primitives did not exist.

vd3 can do better than the industry while staying aligned: same data model and
status vocabulary, 100% first-party implementation, zero new dependencies, and
a transport-agnostic headless `useChat` (no hard dependency on the AI SDK),
plus a safe built-in Markdown renderer for assistant output.

## What Changes

- **Data model** (`src/chat/types.ts`): `ChatMessage` = `{ id, role, parts[],
  createdAt?, metadata? }` with `role: "system" | "user" | "assistant"` and
  typed parts `text | reasoning | tool | file | source` — structurally aligned
  with the AI SDK `UIMessage` shape. `ChatStatus = "ready" | "submitted" |
  "streaming" | "error"`.
- **Headless state** (`useChat` composable): `messages`, `status`, `error`,
  `send()`, `stop()`, `regenerate()`, `setMessages()`, `clear()`, `remove()`.
  The caller supplies a `transport(messages, ctx)` — any async function or
  async iterable that streams via `ctx.onDelta(text)` / `ctx.onPart(part)` —
  so vd3 works with fetch/SSE, WebSocket, an on-device engine, or a local demo
  engine without depending on any vendor SDK.
- **Components** (all `Vd*` exports, markup in `css/components/chat.css`):
  - `VdMarkdown` — general-purpose, XSS-safe Markdown renderer (GFM-ish
    subset), code fences highlighted through the existing `highlightCode`.
    Chat consumes it for text parts; any app can render Markdown with it.
  - `VdChat` — layout wrapper (header / messages / prompt slots).
  - `VdChatMessages` — scrollable `role="log"` region, auto-scroll that
    follows streaming unless the user scrolled up, scroll-to-bottom button,
    typing indicator on `submitted`, empty-state slot, `message` / `part`
    slots, per-role `user` / `assistant` prop overrides.
  - `VdChatMessage` — bubble (`article`): `side` (left/right, default by
    role), `variant` (naked/soft/outline/solid), `avatar`, `actions`
    (copy/retry/custom), `compact`, default rendering of every part type,
    slots `leading` / `header` / `files` / `content` / `part` / `actions`.
  - `VdChatPrompt` — form + autogrowing textarea, `v-model`, `v-model:files`,
    Enter submits / Shift+Enter newline, attachment chips, emits `submit` /
    `stop` / `reload`, slots `header` / `tools` / `footer`.
  - `VdChatPromptSubmit` — status-aware button: `ready` → send, `submitted` /
    `streaming` → stop, `error` → retry.
  - `VdChatTyping` — three-dot typing indicator (`role="status"`).
  - `VdChatShimmer` — animated shimmer text for streaming placeholders.
  - `VdChatReasoning` — collapsible "thinking" block, auto-opens while
    streaming.
  - `VdChatTool` — collapsible tool-invocation block with state icon and
    args/result JSON.
  - `VdChatAttachment` — file chip with upload progress and remove.
  - `VdChatPalette` — embeds a chat in a modal (`VdModal`), drawer
    (`VdOffcanvas`), or a **draggable, resizable floating window** (8-edge
    pointer resize + keyboard-accessible handle, viewport clamping, optional
    `vanduo-*` localStorage persistence) — the pattern proven in oolaflow's
    floating chat window. `v-model:open`, `v-model:pos`, `v-model:size`,
    `compact`.
- **Window math** (`src/chat/window.ts` + `useChatWindow`): pure, unit-tested
  `clampChatWindowPoint` / `clampChatWindowSize` / `resizeChatWindowBox`
  (8 directions, min 280×320, viewport margin 8px — the oolaflow algorithm)
  and the pointer/keyboard drag-resize driver.
- **CSS**: new `css/components/chat.css` registered in `css/vd3.css`; all
  motion through `var(--vd-duration-*)`, honors `prefers-reduced-motion` and
  `data-motion`.
- **Exports**: 12 new components (73 → 85), 2 new composables (45 → 47),
  chat types, `renderMarkdown`, window helpers from the package root.

## Capabilities

### New Capabilities

- `components`: `VdMarkdown` + the 11 `VdChat*` components incl. `VdChatPalette`
  floating/modal/drawer window with drag-resize.
- `composables`: `useChat` (transport-agnostic chat state machine) and
  `useChatWindow` (draggable/resizable floating-window driver).

### Modified Capabilities

- `components` spec inventory (73 → 85 components), `composables` spec inventory
  (45 → 47), `SKILL.md` index, package root exports.

## Impact

- Semver: **additive only** within the still-unpublished v2.0.0 — no migration
  notes needed; no existing export changes signature. Consumers on 1.x are
  unaffected (new exports only appear in 2.0.0).
- Public API additions: 12 components, `useChat`, `useChatWindow`,
  `renderMarkdown`, chat/window types and helpers.
- Security: assistant-controlled Markdown MUST be escaped before any markup
  is added; links restricted to http/https/mailto (no `javascript:`, no
  protocol-relative); rendered via `v-html` only through `renderMarkdown`.
- SSR-safe: all DOM/storage access inside `onMounted` / event handlers /
  `onScopeDispose`; no module-scope DOM reads.
- Tests: one mount spec per exported SFC (per `component-mount-specs`),
  `useChat` lifecycle specs (send/stream/stop/error/regenerate), Markdown XSS
  specs, window-math specs, `useChatWindow` pointer specs.
- Docs: new `/components/chat` page in vd3-docs with an animated, self-playing
  Eliza demo (docs-only engine module) plus an `/interactive/chat` entry;
  changelog entries in `CHANGELOG.md` and the docs changelog v2.0.0 card;
  granular skill files for every new export; an `ai-chat` recipe.

## Non-goals

- No dependency on the Vercel AI SDK or any chat vendor SDK — `useChat` is
  transport-agnostic by design.
- No on-device LLM engine inside vd3 (the WebLLM/LiteRT engine stays in the
  wwl-ai-chat project); the Eliza demo engine lives in the docs site only.
- No voice/speech (TTS/STT) in chat components.
- No server/persistence layer — messages are caller-owned.
- No `window.Vanduo*` globals, no IIFE runtime, no new runtime npm dependency.
