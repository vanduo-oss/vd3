---
name: vd-tooltip
export: VdTooltip
docs: https://vd3.vanduo.dev/components/tooltip.md
---

<!-- api:begin (generated — do not edit) -->
# VdTooltip

`import { VdTooltip } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `text` | `string` | Yes | — |
| `position` | `Position \| undefined` | No | — |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Wraps slot content in a `<span>` with `data-tooltip` and `data-tooltip-placement`, delegating positioning and lifecycle to `useTooltips(root)` (which flips placement if clipped by the viewport).
- `text` renders plain text only; if you need sanitized HTML (`data-tooltip-html`), custom delays (`data-tooltip-delay`), or want to avoid the extra wrapper `<span>`, call `useTooltips(root)` directly on a container.
- Ensure the slotted element is focusable (such as `<button>` or `<a>`) so keyboard focus shows the tooltip and `aria-describedby` attaches to the interactive child; hovering the tooltip keeps it open (`120ms` hide delay), while `Escape`, `scroll`, and `resize` dismiss it.
- SSR-safe: DOM observers, listeners, and `document.body` tooltip portals are only attached inside `onMounted`.

## Minimal example

```vue
<script setup lang="ts">
import { VdTooltip } from "@vanduo-oss/vd3";
</script>

<template>
  <VdTooltip text="Copy permalink" position="bottom">
    <button type="button" class="vd-btn">Copy</button>
  </VdTooltip>
</template>
```
