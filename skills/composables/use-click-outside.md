---
name: use-click-outside
export: useClickOutside
docs: https://vd3.vanduo.dev/guides/vd3-ecosystem.md
---

<!-- api:begin (generated — do not edit) -->
# useClickOutside

Module: `src/composables/useClickOutside.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useClickOutside` | `(refs: Ref<MaybeEl, MaybeEl>[], handler: () => void, enabled: Ref<boolean, boolean>) => void` | Calls `handler` when a `pointerdown` lands outside ALL of `refs`. Active only while `enabled` is true. The listener is attached on the next tick after `enabled` flips true so the very click that opened the target can't immediately close it, and it runs in the capture phase so it fires even if inner handlers stop propagation. Promoted from the vd2 docs site as a sanctioned public composable — the outside-click authority behind teleported overlays such as `VdThemeCustomizer` where a backdrop alone is unreliable. SSR-safe: the listener is only ever attached against a live `document`. |
<!-- api:end -->

## Usage & gotchas

- Invokes `handler` when a `pointerdown` lands outside **all** template refs in `refs` while `enabled.value` is `true`—include both the trigger ref and the floating panel ref (especially for `<Teleport>`ed overlays).
- Defers `document` listener attachment (`setTimeout(..., 0)`) when `enabled` flips `true` so the opening click cannot immediately close the target, and listens in the **capture phase** so inner `stopPropagation()` calls cannot block outside-click detection.
- Watches `enabled` with `{ immediate: true }` (attaches right away if initially `true`), guards `typeof document === "undefined"` for SSR safety, and always removes the listener on `onUnmounted`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useClickOutside } from "@vanduo-oss/vd3";

const open = ref(false);
const triggerRef = ref<HTMLElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);

useClickOutside([triggerRef, panelRef], () => {
  open.value = false;
}, open);
</script>

<template>
  <button ref="triggerRef" type="button" @click="open = !open">Menu</button>
  <div v-if="open" ref="panelRef" class="vd-card">Popover content</div>
</template>
```
