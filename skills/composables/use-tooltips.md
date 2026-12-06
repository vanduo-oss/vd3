---
name: use-tooltips
export: useTooltips
docs: https://vd3.vanduo.dev/components/tooltip.md
---

<!-- api:begin (generated — do not edit) -->
# useTooltips

Module: `src/composables/useTooltips.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useTooltips` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>, options?: UseTooltipsOptions \| undefined) => void` | Wire tooltip triggers within a mounted root. Rich content is sanitized. |

## Types

- `UseTooltipsOptions`: `UseTooltipsOptions`
<!-- api:end -->

## Usage & gotchas

- **Attribute contract & variants**: Scans `root.value` (including `root.value` itself) on `onMounted` for `[data-tooltip]` and `[data-tooltip-html]`, and observes dynamic DOM/attribute changes via `MutationObserver`. Optional `data-tooltip-placement` (`top` | `bottom` | `left` | `right`, auto-flipped when clipped), `data-tooltip-delay` (overrides `options.showDelay`, default `0` ms), `data-tooltip-variant`, and `data-tooltip-size` map to `.vd-tooltip-*` classes.
- **Body portal & HTML sanitization**: Renders `<div class="vd-tooltip" role="tooltip">` on `document.body` (`position: fixed`) and links `aria-describedby` to the trigger or its first focusable descendant. `[data-tooltip-html]` is passed through `sanitizeHtml(..., { allowStyle: false })` and strips `href` from any `<a>` elements.
- **Hover bridge & global dismissal**: `mouseleave` waits `120` ms before hiding (unless focus remains inside the trigger) so the pointer can cross onto the tooltip; `Escape`, `resize`, and `scroll` (capture) dismiss immediately.
- **Shared ownership guard & teardown**: Triggers are tracked in a module-level `WeakSet` to prevent duplicate wiring across overlapping roots. `onUnmounted` hides any active tooltip, disconnects the `MutationObserver`, clears timers, and removes trigger, `document`, and `window` listeners.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useTooltips } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
useTooltips(root, { showDelay: 150 });
</script>

<template>
  <div ref="root">
    <button
      type="button"
      class="vd-btn"
      data-tooltip="Copy link to clipboard"
      data-tooltip-placement="bottom"
    >
      Copy
    </button>
    <span
      tabindex="0"
      data-tooltip-html="<strong>Tip:</strong> Supports <em>sanitized</em> HTML"
    >
      Info
    </span>
  </div>
</template>
```
