---
name: use-image-box
export: useImageBox
docs: https://vd3.vanduo.dev/media/image-box.md
---

<!-- api:begin (generated — do not edit) -->
# useImageBox

Module: `src/composables/useImageBox.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useImageBox` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>, options?: UseImageBoxOptions \| undefined) => ImageBoxController` | — |

## Types

- `UseImageBoxOptions`: `UseImageBoxOptions` — Scans `root` for `[data-image-box]` triggers and wires a shared lightbox. Click (or Enter/Space on non-interactive triggers) opens one `.vd-image-box-backdrop` in `body`. Triggers that share a root and the same `data-image-box-group` (empty group included) can be stepped with the controller, on-screen buttons, or arrow keys. The shared backdrop is refcounted at module scope, created lazily on the first mount and removed when the last consumer unmounts. SSR-safe: browser access lives inside `onMounted` / event handlers.
- `ImageBoxChangeDetail`: `ImageBoxChangeDetail`
- `ImageBoxController`: `ImageBoxController`
<!-- api:end -->

## Usage & gotchas

- Scans `root` on mount (SSR-safe) for `[data-image-box]` triggers, marks `root` with `data-vd-image-box-root`, and wires a single refcounted `.vd-image-box-backdrop` on `document.body` shared across all mounted `useImageBox` instances (the first mounted consumer's `scrollThreshold`, default `50`, governs scroll-to-dismiss).
- Resolves the image URL in order: `data-image-box-full-src` → `data-image-box-src` → `img.src` → `a.href` (caption from `data-image-box-caption` or `img.alt`), and groups triggers in the same `[data-vd-image-box-root]` sharing `data-image-box-group` (including empty) for prev/next stepping.
- Non-`<button>` / non-`<a>` triggers receive `.vd-image-box-trigger`, `role="button"`, `tabindex="0"`, `aria-label`, and `Enter`/`Space` handling; opening traps focus via `useFocusTrap`, adds `body-image-box-open` + `--vd-scrollbar-width` on `document.body`, and dispatches bubbling `imageBox:open`, `imageBox:change`, and `imageBox:close` events on the trigger.
- Call `refresh()` after dynamically adding triggers; `onUnmounted` cleans up trigger bindings and removes the shared backdrop once the last consumer unmounts.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useImageBox } from "@vanduo-oss/vd3";

const gallery = ref<HTMLElement | null>(null);
const { open } = useImageBox(gallery, { scrollThreshold: 80 });
</script>

<template>
  <div ref="gallery">
    <img
      src="/thumbs/one.jpg"
      data-image-box
      data-image-box-full-src="/full/one.jpg"
      data-image-box-group="hero"
      alt="First image"
    />
    <img
      src="/thumbs/two.jpg"
      data-image-box
      data-image-box-full-src="/full/two.jpg"
      data-image-box-group="hero"
      alt="Second image"
    />
    <button type="button" @click="open(0)">Open first</button>
  </div>
</template>
```
