---
name: vd-flex-deck
export: VdFlexDeck
docs: https://vd3.vanduo.dev/components/flex-deck.md
---

<!-- api:begin (generated — do not edit) -->
# VdFlexDeck

`import { VdFlexDeck } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `items` | `readonly FlexDeckItem[]` | Yes | — |
| `modelValue` | `string \| number \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `select` | `item: FlexDeckItem, index: number` |
| `update:modelValue` | `value: string \| number` |

## Slots

| Slot | Signature |
| --- | --- |
| `item` | `((props: { item: FlexDeckItem; index: number; active: boolean; }) => any) \| undefined` |
| `icon` | `((props: { item: FlexDeckItem; index: number; }) => any) \| undefined` |

## Exported Types

- `FlexDeckItem`: `FlexDeckItem`
<!-- api:end -->

## Usage & gotchas

- Expanding horizontal card strip on desktop that collapses into a vertical accordion stack below `768px`; `v-model` accepts either a `0`-based index (default `0`) or an item's `id` (`item.id ?? index` is emitted).
- Each card renders as `role="button"` with `tabindex="0"` and `aria-pressed`, supporting `Enter`/`Space`, `Home`/`End`, and directional arrows (`ArrowLeft`/`ArrowRight`, plus `ArrowUp`/`ArrowDown` when stacked vertically).
- `image` sets `--vd-flex-deck-bg: url(...)` and `accent` sets `--vd-flex-deck-accent` (defaulting to a 6-color `--vd-golden-*` cycle); inactive titles/subtitles remain hidden on desktop until expanded.
- Use `#icon="{ item, index }"` to customize the corner badge or `#item="{ item, index, active }"` to replace the entire card layout.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdFlexDeck, type FlexDeckItem } from "@vanduo-oss/vd3";

const items: FlexDeckItem[] = [
  { id: "design", title: "Design", subtitle: "Fibonacci proportions", icon: "palette" },
  { id: "motion", title: "Motion", subtitle: "Adaptive durations", icon: "sparkle" },
  { id: "a11y", title: "Accessibility", subtitle: "Keyboard and ARIA built in", icon: "shield-check" },
];

const active = ref<string | number>("design");
</script>

<template>
  <VdFlexDeck v-model="active" :items="items" />
</template>
```
