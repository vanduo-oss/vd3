---
name: vd-modal
export: VdModal
docs: https://vd3.vanduo.dev/components/modal.md
---

<!-- api:begin (generated — do not edit) -->
# VdModal

`import { VdModal } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | Yes | — |
| `title` | `string \| undefined` | No | — |
| `size` | `ModalSize \| undefined` | No | — |
| `closeOnBackdrop` | `boolean \| undefined` | No | — |
| `glass` | `boolean \| undefined` | No | Frosted glass panel + backdrop (`.vd-modal-glass` / `.vd-modal-glass-backdrop`). |
| `golden` | `boolean \| undefined` | No | Enforce landscape Golden Ratio (1.618:1) minimum proportion by default (default true). |
| `stableHeight` | `boolean \| undefined` | No | Keep panel height stable when switching tabs so the modal does not jump (default true). |
| `animated` | `boolean \| undefined` | No | Whether animation is enabled (default true). |
| `duration` | `number \| undefined` | No | Custom duration in ms override. |

## Emits

| Event | Payload |
| --- | --- |
| `close` | `—` |
| `update:open` | `value: boolean` |

## Slots

| Slot | Signature |
| --- | --- |
| `header` | `((props: {}) => any) \| undefined` |
| `default` | `((props: {}) => any) \| undefined` |
| `footer` | `((props: {}) => any) \| undefined` |

## Exported Types

- `ModalSize`: `ModalSize`
<!-- api:end -->

## Usage & gotchas

- Controlled via `open` (`v-model:open` or `:open` + `@update:open`/`@close`); teleports to `<body>` with `inheritAttrs: false` so fallthrough attributes (`class`, `style`, `data-*`) land on the `.vd-modal` dialog root.
- Traps focus via `useFocusTrap`, closes on `Escape` and backdrop click (unless `:close-on-backdrop="false"`), and restores focus to the previously focused element after the leave transition finishes.
- Both `golden` (landscape 1.618:1 minimum proportion) and `stableHeight` (locks max observed panel height via `ResizeObserver` so tab switching does not jump) default to `true`; pass `:golden="false"` or `:stable-height="false"` for compact dialogs or freely resizing content.
- Provide `title` (or `#header`): without `title`, `aria-label` falls back to `"Dialog"`, and the built-in close button (`VdIcon name="close"`) only renders when `title` or `#header` is present.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdButton, VdModal } from "@vanduo-oss/vd3";

const open = ref(false);
</script>

<template>
  <VdButton @click="open = true">Open modal</VdButton>

  <VdModal v-model:open="open" title="Delete project" size="sm" :golden="false">
    <p>This action cannot be undone.</p>
    <template #footer>
      <VdButton variant="ghost" @click="open = false">Cancel</VdButton>
      <VdButton variant="danger" @click="open = false">Delete</VdButton>
    </template>
  </VdModal>
</template>
```
