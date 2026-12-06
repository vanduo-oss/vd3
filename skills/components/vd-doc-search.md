---
name: vd-doc-search
export: VdDocSearch
docs: https://vd3.vanduo.dev/components/doc-search.md
---

<!-- api:begin (generated — do not edit) -->
# VdDocSearch

`import { VdDocSearch } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `data` | `DocSearchDoc[]` | Yes | Searchable documents (see `DocSearchDoc`). |
| `minQueryLength` | `number \| undefined` | No | Queries shorter than this never search. Donor default `2`. |
| `maxResults` | `number \| undefined` | No | Maximum results shown. Donor default `10`. |
| `debounceMs` | `number \| undefined` | No | Debounce applied to typing, in ms. Donor default `150`. |
| `highlightTag` | `string \| undefined` | No | Wrapper tag for highlighted matches (safe whitelist). Donor default `mark`. |
| `keyboardShortcut` | `boolean \| undefined` | No | Enable the Cmd/Ctrl+K shortcut and its badge. Donor default `true`. |
| `placeholder` | `string \| undefined` | No | Input placeholder. |
| `emptyTitle` | `string \| undefined` | No | Empty-state heading. |
| `emptyText` | `string \| undefined` | No | Empty-state body. |
| `ariaLabel` | `string \| undefined` | No | Listbox accessible name. |

## Emits

| Event | Payload |
| --- | --- |
| `select` | `result: DocSearchResult` |
| `close` | `—` |
| `search` | `query: string, results: DocSearchResult[]` |
| `open` | `—` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Purely data-driven over `data: DocSearchDoc[]` (no DOM scraping); ranking weights `title` > `category` > `keywords` (auto-extracted from `title` + `content` when omitted) > `content`.
- Trimmed queries shorter than `minQueryLength` (default `2`) clear results and keep the listbox closed; live input is debounced by `debounceMs` (default `150`).
- `keyboardShortcut` (default `true`) binds a global `Cmd/Ctrl+K` listener to focus and select the input and displays the `⌘K` badge—avoid mounting multiple active instances with `keyboardShortcut: true` on the same page.
- `titleHtml` and `excerptHtml` are HTML-escaped before wrapping matches in `highlightTag` (whitelisted to `"mark" | "span" | "strong" | "em"`, falling back to `"mark"`). Selecting an option closes the panel, clears the input, and emits `select(result)`.

## Minimal example

```vue
<script setup lang="ts">
import {
  VdDocSearch,
  type DocSearchDoc,
  type DocSearchResult,
} from "@vanduo-oss/vd3";

const docs: DocSearchDoc[] = [
  {
    id: "button",
    title: "Button",
    category: "Components",
    content: "Trigger actions and form submissions.",
  },
  {
    id: "dock",
    title: "Dock",
    category: "Interactive",
    content: "Morphing edge navigation bar.",
  },
];

function onSelect(result: DocSearchResult) {
  console.log("Selected:", result.href);
}
</script>

<template>
  <VdDocSearch
    :data="docs"
    placeholder="Search docs..."
    @select="onSelect"
  />
</template>
```
