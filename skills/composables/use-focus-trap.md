---
name: use-focus-trap
export: useFocusTrap
docs: https://vd3.vanduo.dev/guides/accessibility.md
---

<!-- api:begin (generated — do not edit) -->
# useFocusTrap

Module: `src/composables/useFocusTrap.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useFocusTrap` | `(container: Ref<HTMLElement \| null, HTMLElement \| null>) => { active: Ref<boolean, boolean>; activate: () => void; deactivate: () => void; }` | — |
<!-- api:end -->

## Usage & gotchas

- Traps `Tab` and `Shift+Tab` inside `container` only while `active.value` is `true`; call `activate()` when opening a modal/drawer (which also focuses the first visible focusable descendant) and `deactivate()` when closing.
- Skips `[disabled]`, `[tabindex="-1"]`, and elements hidden via `display: none`, `visibility: hidden`, `[hidden]`, `[inert]`, `[aria-hidden="true"]`, or inactive `.vd-tab-pane:not(.is-active)` tabs; if no focusable elements exist, `Tab` is prevented without moving focus.
- Does not store or restore focus to the opener element on `deactivate()` — capture `document.activeElement` before calling `activate()` and refocus it on close.
- SSR-safe: attaches the `keydown` listener to `window` in `onMounted` and removes it in `onUnmounted`.

## Minimal example

```vue
<script setup lang="ts">
import { nextTick, ref } from "vue";
import { useFocusTrap } from "@vanduo-oss/vd3";

const dialogEl = ref<HTMLElement | null>(null);
const open = ref(false);
const { activate, deactivate } = useFocusTrap(dialogEl);

async function openDialog() {
  open.value = true;
  await nextTick();
  activate();
}

function closeDialog() {
  deactivate();
  open.value = false;
}
</script>

<template>
  <button type="button" @click="openDialog">Open</button>
  <div v-if="open" ref="dialogEl" role="dialog" aria-modal="true" tabindex="-1">
    <input type="text" placeholder="Focusable input" />
    <button type="button" @click="closeDialog">Close</button>
  </div>
</template>
```
