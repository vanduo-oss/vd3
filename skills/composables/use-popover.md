---
name: use-popover
export: usePopover
docs: https://vd3.vanduo.dev/components/popover.md
---

<!-- api:begin (generated — do not edit) -->
# usePopover

Module: `src/composables/usePopover.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `usePopover` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>, options?: UsePopoverOptions \| undefined) => UsePopoverController` | — |

## Types

- `PopoverPlacement`: `"left" \| "right" \| "bottom" \| "top"`
- `UsePopoverOptions`: `UsePopoverOptions`
- `UsePopoverController`: `UsePopoverController`
<!-- api:end -->

## Usage & gotchas

- Handles two markup modes under `root`: **target-panel** (`.vd-popover-trigger, [data-vd-popover-target]` toggling `hidden` on a pre-authored panel with `.vd-popover-panel`) and **attribute-built bubble** (`[data-vd-bubble], [data-vd-popover]` without `data-vd-popover-target`, appending a `.vd-bubble-content` dialog to `document.body`).
- Bubble HTML (`data-vd-bubble-html` / `data-vd-popover-html`) is sanitized via `sanitizeHtml` with `allowStyle: false`; SVG elements are stripped unless `data-vd-bubble-allow-svg` or `data-vd-popover-allow-svg` is set.
- Panel mode defaults to `click focus` triggers (`data-vd-popover-trigger`), `80` ms hover-leave grace, and viewport overflow flipping unless `data-vd-popover-flip="false"`; only pure `click`-mode panels and bubbles close on capture-phase outside click, while `Escape` closes open bubbles and the last open panel.
- Dispatches bubbling `bubble:show`/`bubble:hide` or `popover:show`/`popover:hide` from triggers; call `refresh()` on the returned controller for triggers added after mount, and `onScopeDispose` cleans up listeners, hover timers, and body-appended bubble nodes.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { usePopover } from '@vanduo-oss/vd3';

const root = ref<HTMLElement | null>(null);
const { hideAll } = usePopover(root, { placement: 'bottom' });
</script>

<template>
  <div ref="root">
    <button
      type="button"
      class="vd-btn"
      data-vd-popover-target="#info-panel"
      data-vd-popover-trigger="click"
    >
      Details
    </button>
    <div id="info-panel" hidden>
      <p>Anchored popover content.</p>
      <button type="button" @click="hideAll()">Close</button>
    </div>
  </div>
</template>
```
