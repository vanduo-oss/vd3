---
name: vd-code-snippet
export: VdCodeSnippet
docs: https://vd3.vanduo.dev/components/code-snippet.md
---

<!-- api:begin (generated — do not edit) -->
# VdCodeSnippet

`import { VdCodeSnippet } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | `string \| undefined` | No | — |
| `language` | `string \| undefined` | No | — |
| `copyable` | `boolean \| undefined` | No | — |
| `html` | `string \| undefined` | No | — |
| `css` | `string \| undefined` | No | — |
| `js` | `string \| undefined` | No | — |
| `shell` | `string \| undefined` | No | — |
| `vue` | `string \| undefined` | No | — |
| `json` | `string \| undefined` | No | — |
| `defaultOpen` | `boolean \| undefined` | No | — |
| `toggleLabel` | `string \| undefined` | No | Toggle label while collapsed (default "Show Code"). |
| `expandedLabel` | `string \| undefined` | No | Toggle label while expanded (default "Hide Code"). |
| `collapsible` | `boolean \| undefined` | No | — |
| `animated` | `boolean \| undefined` | No | Whether unfold/collapse animations are enabled (default true). |
| `duration` | `number \| undefined` | No | Explicit duration in ms. If omitted, uses adaptive Fibonacci duration. |
| `highlight` | `((code: string, language: string) => string) \| undefined` | No | Optional highlighter. When set, the return value is injected with `v-html`. The function MUST return escaped HTML. Copy always uses the raw source. In chrome mode `language` is the tab key (`html`, `js`, `vue`, …), not a cbun id. In simple mode it is the `language` prop. |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Dual-mode component: passing any tab prop (`html`, `shell`, `css`, `js`, `vue`, `json`) enters **chrome mode** (collapsible `tablist`/`tabpanel` rendered in fixed order `HTML → Shell → CSS → JavaScript → Vue → JSON`, ignoring `code`/`language`). Without tab props, it renders **simple mode** (`<figure>` using `code` and `language`).
- In chrome mode, `collapsible` defaults to `true` and `defaultOpen` defaults to `false` (panes stay in the DOM via `v-show` inside `VdExpandTransition`); pass `defaultOpen` or `:collapsible="false"` when code should start visible.
- `highlight(code, language)` output is rendered via `v-html` and **must return escaped HTML** to prevent XSS (default rendering interpolates safely). In chrome mode `language` is the tab key (`"html"`, `"js"`, `"vue"`, …); in simple mode it is the `language` prop.
- Clipboard copy always uses raw source text (ignoring `highlight` HTML), resets after `1500`ms, and announces `"Copied to clipboard"` or `"Copy failed"` via an `aria-live="polite"` status span (setting `aria-invalid="true"` on failure).

## Minimal example

```vue
<script setup lang="ts">
import { VdCodeSnippet } from "@vanduo-oss/vd3";

const shell = "pnpm add @vanduo-oss/vd3";
const js = 'import { VdButton } from "@vanduo-oss/vd3";';
</script>

<template>
  <VdCodeSnippet :shell="shell" :js="js" default-open />
</template>
```
