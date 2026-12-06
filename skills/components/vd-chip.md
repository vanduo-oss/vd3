---
name: vd-chip
export: VdChip
docs: https://vd3.vanduo.dev/components/chip.md
---

<!-- api:begin (generated — do not edit) -->
# VdChip

`import { VdChip } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `variant` | `StatusVariant \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `outline` | `boolean \| undefined` | No | — |
| `dismissible` | `boolean \| undefined` | No | — |
| `avatar` | `string \| undefined` | No | — |
| `clickable` | `boolean \| undefined` | No | — |
| `animated` | `boolean \| undefined` | No | Whether animation is enabled (default true). |
| `duration` | `number \| undefined` | No | Custom duration in ms override. |

## Emits

| Event | Payload |
| --- | --- |
| `dismiss` | `—` |
| `click` | `event: MouseEvent \| KeyboardEvent` |

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `(((props: {}) => any) & ((props: {}) => any)) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Inert `<span>` by default (`role` and `tabindex` omitted). When `clickable` is `true` and `dismissible` is `false`, the root becomes `role="button"` + `tabindex="0"` and emits `click` on mouse click, `Enter`, or `Space`.
- When both `clickable` and `dismissible` are `true`, the root stays non-interactive and renders an inner `<button class="vd-chip-action">` for `@click` alongside `<button class="vd-chip-close">` for `@dismiss` (stopping propagation so dismissing never triggers `click`).
- `dismissible` only emits `dismiss` — the parent must remove or hide the chip (`v-if` or filtering a list). With `animated: true` (default), `dismiss` fires after the WAAPI scale/fade animation (`144`ms / `89`ms reduced) finishes.
- `avatar` renders a decorative `<img class="vd-chip-avatar" alt="" />`, and note the prop is `outline` (unlike `VdBadge`'s `outlined`).

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdChip } from "@vanduo-oss/vd3";

const tags = ref(["Vue 3", "TypeScript", "CSS"]);
const removeTag = (tag: string): void => {
  tags.value = tags.value.filter((t) => t !== tag);
};
</script>

<template>
  <VdChip
    v-for="tag in tags"
    :key="tag"
    variant="info"
    outline
    dismissible
    @dismiss="removeTag(tag)"
  >
    {{ tag }}
  </VdChip>
</template>
```
