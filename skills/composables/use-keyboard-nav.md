---
name: use-keyboard-nav
export: useKeyboardNav
docs: https://vd3.vanduo.dev/guides/accessibility.md
---

<!-- api:begin (generated — do not edit) -->
# useKeyboardNav

Module: `src/composables/useKeyboardNav.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useKeyboardNav` | `(container: Ref<HTMLElement \| null, HTMLElement \| null>, options: UseKeyboardNavOptions) => { activeIndex: Ref<number, number>; setItems: (count: number) => void; }` | — |

## Types

- `UseKeyboardNavOptions`: `UseKeyboardNavOptions`
<!-- api:end -->

## Usage & gotchas

- Attaches a `keydown` listener to `container` in `onMounted` (SSR-safe) and removes it from that same element in `onUnmounted`.
- Queries `options.itemSelector` inside `container` on every keydown, skipping elements with `[disabled]` or `aria-disabled="true"`; matched items must be focusable (`<button>`, `<a href>`, or `tabindex`) since navigation calls `.focus()`.
- Syncs `activeIndex` from `document.activeElement` before stepping (keeping mouse clicks and arrow keys aligned); `ArrowDown`/`ArrowRight`, `ArrowUp`/`ArrowLeft`, `Home`, and `End` clamp at the ends without wrapping, while `Enter` calls `onSelect?.(activeIndex.value)` and `Escape` calls `onEscape?.()`.
- Call `setItems(count)` when a dynamic list shrinks so `activeIndex` is clamped within `0..count - 1`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useKeyboardNav } from "@vanduo-oss/vd3";

const listEl = ref<HTMLElement | null>(null);
const items = ["Cut", "Copy", "Paste"];

const { activeIndex } = useKeyboardNav(listEl, {
  itemSelector: '[role="menuitem"]',
  onSelect: (index) => console.log("Selected:", items[index]),
});
</script>

<template>
  <div ref="listEl" role="menu">
    <button
      v-for="(label, i) in items"
      :key="label"
      type="button"
      role="menuitem"
      :tabindex="i === activeIndex ? 0 : -1"
    >
      {{ label }}
    </button>
  </div>
</template>
```
