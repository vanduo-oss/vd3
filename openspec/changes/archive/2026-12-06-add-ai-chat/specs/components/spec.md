# components

## ADDED Requirements

### Requirement: vd-markdown-safe-renderer

vd3 SHALL provide a general-purpose `VdMarkdown` component and an exported
`renderMarkdown(source, opts?)` function that convert a Markdown string to HTML
using only first-party code. The renderer MUST escape all raw HTML in the
source before adding its own tags, MUST restrict links to `http:`, `https:`,
and `mailto:` destinations (rejecting control characters, HTML entities such as
`&colon;`, backslashes, `javascript:`-style schemes, and protocol-relative
`//…` URLs — rejected links render as plain text), and MUST emit
`rel="noopener noreferrer"` on links. Fenced code blocks MUST be highlighted
through the existing `highlightCode` (`vd-tk-*` spans). The renderer MUST
support ATX headings, paragraphs, fenced and inline code, bold, italic,
strikethrough, links, ordered/unordered lists with 2-space nesting, blockquotes,
horizontal rules, and single-newline line breaks (unless `breaks: false`).
The renderer MUST NOT throw on partial (mid-stream) input.

#### Scenario: raw HTML is escaped

- **GIVEN** `renderMarkdown('<script>alert(1)</script>')`
- **WHEN** the result is assigned as HTML
- **THEN** no `<script>` element SHALL exist in the output
- **AND** the literal text SHALL appear escaped

#### Scenario: dangerous link schemes are neutralized

- **GIVEN** `renderMarkdown('[click](javascript:alert(1))')` and
  `renderMarkdown('[x](//evil.example)')`
- **WHEN** the result is inspected
- **THEN** no `<a>` tag with a non-http(s)/mailto href SHALL exist
- **AND** the link label SHALL render as plain text

#### Scenario: code fences use the first-party highlighter

- **GIVEN** a fenced block with a known language
- **WHEN** rendered
- **THEN** the `<pre><code>` content SHALL contain `vd-tk-*` spans

#### Scenario: VdMarkdown renders the safe HTML

- **GIVEN** `VdMarkdown` mounted with `source` containing Markdown
- **WHEN** the DOM is inspected
- **THEN** the root SHALL be `.vd-markdown` and contain the rendered elements

### Requirement: vd-chat-data-model

vd3 SHALL export the chat data model from the package root: `ChatRole`
(`"system" | "user" | "assistant"`), `ChatStatus` (`"ready" | "submitted" |
"streaming" | "error"`), `ChatPart` (union of `text`, `reasoning`, `tool`,
`file`, `source` parts), `ChatMessage` (`{ id, role, parts, createdAt?,
metadata? }`), `ChatTransport`, plus helpers `chatText(message)` and
`createTextMessage(role, text, id?)`.

#### Scenario: text helper concatenates text parts

- **GIVEN** a message with two `text` parts
- **WHEN** `chatText(message)` is called
- **THEN** the parts' text SHALL be concatenated in order

### Requirement: vd-chat-layout

`VdChat` SHALL render a `.vd-chat` layout with a `header` slot, a default slot
for the messages region, and a `prompt` slot for the composer.

#### Scenario: slots land in regions

- **GIVEN** `VdChat` with all three slots filled
- **WHEN** the DOM is inspected
- **THEN** `.vd-chat-header`, `.vd-chat-body`, and `.vd-chat-footer` SHALL each
  contain the respective slot content

### Requirement: vd-chat-messages

`VdChatMessages` SHALL render a scrollable `.vd-chat-messages` region with
`role="log"` and `aria-live="polite"`, one `VdChatMessage` per entry of
`messages` (overridable via the `message` slot, per-part via the `part` slot),
per-role prop overrides via `user` and `assistant`. It SHALL scroll to the
bottom on mount, and while `autoScroll` is true it SHALL keep following new
content while the user is within `scrollThreshold` (default 80px) of the
bottom; otherwise it SHALL show a scroll-to-bottom button that scrolls smoothly
to the bottom on click. When `status` is `"submitted"` it SHALL render a
`VdChatTyping` indicator (overridable via the `indicator` slot). When
`messages` is empty the `empty` slot SHALL render.

#### Scenario: messages render with role defaults

- **GIVEN** one user and one assistant message
- **WHEN** rendered with default props
- **THEN** the user message SHALL have `data-side="right"` and the assistant
  `data-side="left"`

#### Scenario: streaming follow vs. user scroll

- **GIVEN** `autoScroll: true` and the container scrolled to the bottom
- **WHEN** a new part streams in
- **THEN** the container SHALL remain scrolled to the bottom
- **AND WHEN** the user scrolls up beyond the threshold
- **THEN** the scroll-to-bottom button SHALL appear and auto-scroll SHALL pause

### Requirement: vd-chat-message

`VdChatMessage` SHALL render an `<article class="vd-chat-message">` for a
`message` (`ChatMessage`) with `data-side` (default by role: user `right`,
assistant `left`), `data-variant` (`naked | soft | outline | solid`; default
user `soft`, assistant `naked`), optional `avatar` (`{ src?, icon?, alt? }`),
`compact`, and `actions` (`{ label, icon?, onClick? }[]`) rendered as labelled
icon buttons that also emit `action`. It SHALL render `file` parts as
`VdChatAttachment`, `text` parts as `VdMarkdown`, `reasoning` parts as
`VdChatReasoning`, `tool` parts as `VdChatTool`, and `source` parts as link
chips by default; the `content` slot SHALL override the whole body and the
`part` slot individual parts. Slots `leading`, `header`, `files`, `actions`
SHALL be supported. `createdAt` SHALL render as a `<time>` in the header area.

#### Scenario: role defaults and overrides

- **GIVEN** a user message with `side="left"` passed
- **WHEN** rendered
- **THEN** `data-side` SHALL be `"left"`

#### Scenario: action buttons announce and emit

- **GIVEN** `actions=[{ label: "Copy", icon: "copy" }]`
- **WHEN** the button is clicked
- **THEN** the `action` event SHALL fire with `{ action, message }`
- **AND** the button SHALL carry `aria-label="Copy"`

### Requirement: vd-chat-prompt

`VdChatPrompt` SHALL render a `<form class="vd-chat-prompt">` with an
autogrowing `<textarea>` bound to `modelValue` (`update:modelValue`), growing
up to `maxRows` (default 8). Enter without Shift SHALL submit; Shift+Enter
SHALL insert a newline. It SHALL emit `submit` with `{ text, files }` and reset
the draft via `update:modelValue("")` on submit, re-emit `stop` / `reload` from
its default submit button, and support `v-model:files` (`File[]`) with
attachment chips in the `header` slot and an attach button (hidden
`<input type="file">`) when `allowAttachments`. Slots `header`, `tools`,
`footer` SHALL be supported; with no `footer` slot a default footer with
`VdChatPromptSubmit` SHALL render.

#### Scenario: Enter submits, Shift+Enter does not

- **GIVEN** a mounted `VdChatPrompt` with text
- **WHEN** Enter is pressed without Shift
- **THEN** `submit` SHALL emit with the current text
- **AND WHEN** Enter is pressed with Shift
- **THEN** `submit` SHALL NOT emit

#### Scenario: autogrow respects maxRows

- **GIVEN** `maxRows: 3`
- **WHEN** the value grows beyond three rows
- **THEN** the textarea height SHALL stop growing and scroll internally

### Requirement: vd-chat-prompt-submit

`VdChatPromptSubmit` SHALL render a button whose behavior follows `status`:
`ready` → send icon + emits `submit`; `submitted` or `streaming` → stop icon +
emits `stop`; `error` → retry icon + emits `reload`. It SHALL accept `disabled`,
`variant`, `color`, `size` forwarded to the underlying `VdButton`.

#### Scenario: status drives the button

- **GIVEN** `status="streaming"`
- **WHEN** the button is clicked
- **THEN** `stop` SHALL emit
- **AND WHEN** `status="error"`
- **THEN** clicking SHALL emit `reload`

### Requirement: vd-chat-typing

`VdChatTyping` SHALL render `.vd-chat-typing` with `role="status"`, three
animated dots, and a screen-reader-only `label` (default "Assistant is
typing"). The dot animation SHALL be disabled under `prefers-reduced-motion` /
`data-motion="reduce|off"`.

#### Scenario: accessible announcement

- **GIVEN** a mounted `VdChatTyping`
- **WHEN** the DOM is inspected
- **THEN** `role="status"` SHALL be present with the label text

### Requirement: vd-chat-shimmer

`VdChatShimmer` SHALL render `.vd-chat-shimmer` showing `text` (default
"Loading") with a CSS gradient shimmer animation, disabled under reduced
motion.

#### Scenario: renders text with shimmer class

- **GIVEN** `text="Thinking"`
- **WHEN** rendered
- **THEN** the element SHALL contain "Thinking" and the shimmer class

### Requirement: vd-chat-reasoning

`VdChatReasoning` SHALL render a collapsible `.vd-chat-reasoning` block with a
toggle button (`aria-expanded`, chevron) labelled "Thinking…" (or `label`),
whose body renders `text` through `VdMarkdown`. While `state` is `"streaming"`
the block SHALL be open; when `state` becomes `"done"` the user's toggle
choice SHALL persist. It SHALL support `open` / `update:open` and an optional
`duration` display.

#### Scenario: streaming auto-opens

- **GIVEN** `state="streaming"`
- **WHEN** rendered
- **THEN** the toggle SHALL have `aria-expanded="true"`
- **AND WHEN** the component updates to `state="done"`
- **THEN** the block SHALL close unless the user opened it

### Requirement: vd-chat-tool

`VdChatTool` SHALL render a collapsible `.vd-chat-tool` row for a tool
invocation: state icon (spinner while running, check when `output-available`,
error icon on `output-error`), title `tool` plus a status caption, and an
expandable body with the pretty-printed JSON of `args` / `result` / `error`
highlighted as JSON. It SHALL auto-open while the state is not terminal.

#### Scenario: terminal states collapse by default

- **GIVEN** `state="output-available"`
- **WHEN** rendered
- **THEN** `aria-expanded` SHALL be `"false"`
- **AND WHEN** `state="input-available"`
- **THEN** `aria-expanded` SHALL be `"true"`

### Requirement: vd-chat-attachment

`VdChatAttachment` SHALL render a `.vd-chat-attachment` chip with a media icon
(image vs generic file by `mediaType`), `name`, an optional upload progress bar
when `progress < 1`, and a remove button (`aria-label="Remove attachment"`)
when `removable` that emits `remove`. It SHALL accept either a `file`
(`ChatFilePart`) or flat `name` / `mediaType` / `url` / `progress` props.

#### Scenario: remove emits

- **GIVEN** a mounted attachment with `removable: true`
- **WHEN** the remove button is clicked
- **THEN** `remove` SHALL emit

### Requirement: vd-chat-palette

`VdChatPalette` SHALL embed chat content in a surface chosen by `variant`:
`modal` (default, via `VdModal`), `drawer` (via `VdOffcanvas`, `side` →
`placement`), or `floating` (a fixed-position panel). `open` SHALL be
controlled via `v-model:open`; `close` SHALL emit on dismissal. The `header`
slot (default: title + close button) SHALL be the drag handle for `floating`.
For `floating`, `pos` / `windowSize` SHALL be controlled via `v-model:pos` /
`v-model:windowSize`; the panel SHALL be draggable by the header and resizable from 8
edges plus a keyboard-accessible `se` handle (arrow keys, Shift for a larger
step, `aria-label="Resize chat"`), with all geometry clamped to the viewport
(8px margin, min 280×320, max 2400×2000) through the pure helpers in
`src/chat/window.ts`. When `persist` is set, `{ pos, size }` SHALL be stored
under the `vanduo-chat-<persist>` localStorage key and restored on mount
(client-only, SSR-safe). `compact` SHALL propagate to descendant
`VdChatMessages` / `VdChatMessage` via provide/inject.

#### Scenario: floating window drags and clamps

- **GIVEN** `variant="floating"` with `pos={x:100,y:100}`
- **WHEN** the header is dragged left by 500px in a 1280px viewport
- **THEN** `update:pos` SHALL emit an x clamped to the viewport margin (≥ 8)

#### Scenario: resize respects minimum size

- **GIVEN** a floating palette at size 400×500
- **WHEN** the `se` edge is dragged by (-500, -500)
- **THEN** `update:windowSize` SHALL emit at least the minimum 280×320

#### Scenario: keyboard resize on the handle

- **GIVEN** focus on the resize handle
- **WHEN** ArrowRight is pressed
- **THEN** `update:windowSize` width SHALL grow by the step (24px; 48px with Shift)

#### Scenario: modal and drawer reuse vd3 primitives

- **GIVEN** `variant="modal" open` and `variant="drawer" open`
- **WHEN** rendered
- **THEN** the content SHALL appear inside `VdModal` / `VdOffcanvas` markup

#### Scenario: compact propagates

- **GIVEN** `VdChatPalette` with `compact` wrapping a `VdChatMessages`
- **WHEN** a message renders
- **THEN** the message SHALL carry `is-compact`
