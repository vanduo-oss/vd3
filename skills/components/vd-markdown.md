---
name: vd-markdown
export: VdMarkdown
docs: https://vd3.vanduo.dev/components/chat.md
---

<!-- api:begin (generated — do not edit) -->
# VdMarkdown

`import { VdMarkdown } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `source` | `string` | Yes | Markdown source. Raw HTML is always escaped by the renderer. |
| `breaks` | `boolean \| undefined` | No | Single newline renders as <br> (chat-friendly). Default true; `false` follows strict GFM (newline = space). |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- General-purpose, XSS-safe Markdown renderer. Raw HTML in `source` is always escaped; only the renderer's own tags are emitted, so it is safe for untrusted (assistant-generated) content. Links are restricted to `http:`/`https:`/`mailto:` and carry `rel="noopener noreferrer" target="_blank"`.
- Code fences are highlighted with the package's own `highlightCode` (`ts`/`tsx`/`sh`/`bash`… map onto the built-in `js`/`shell` highlighters; unknown languages render as escaped plaintext). Use the headless `renderMarkdown(source, { breaks })` export when you need the HTML string without a component.
- `breaks` defaults to `true` (single newline → `<br>`, chat-friendly); pass `breaks: false` for strict GFM. Partial/streaming input never throws — an unclosed fence renders as a code block up to the current end.
- Styling lives in `css/components/chat.css` (`.vd-markdown`); syntax colors reuse the `--vd-code-*` tokens.

## Minimal example

```vue
<script setup lang="ts">
import { VdMarkdown } from "@vanduo-oss/vd3";

const source = "# Hello\n\nSome **bold** and `code`.";
</script>

<template>
  <VdMarkdown :source="source" />
</template>
```
