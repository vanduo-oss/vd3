---
name: vd-card
export: VdCard
docs: https://vd3.vanduo.dev/components/card.md
---

<!-- api:begin (generated — do not edit) -->
# VdCard

`import { VdCard } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `elevated` | `boolean \| undefined` | No | — |
| `interactive` | `boolean \| undefined` | No | — |
| `glass` | `boolean \| undefined` | No | Frosted glass panel (`.vd-card-glass`). |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `header` | `((props: {}) => any) \| undefined` |
| `default` | `((props: {}) => any) \| undefined` |
| `footer` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Renders `<section class="vd-card">` with `<div class="vd-card-body">` always wrapping the default slot; `<header class="vd-card-header">` and `<footer class="vd-card-footer">` are only rendered when their slots are provided.
- `elevated`, `interactive` (hover/lift affordance), and `glass` (`.vd-card-glass` frosted panel) all default to `false` and can be combined freely.
- `interactive` is visual styling only — it does not add `role="button"`, `tabindex`, or keyboard handlers. Place interactive controls inside the card (e.g., `#footer`) or wire link/button semantics explicitly if the whole card is clickable.

## Minimal example

```vue
<script setup lang="ts">
import { VdButton, VdCard } from "@vanduo-oss/vd3";
</script>

<template>
  <VdCard elevated>
    <template #header>
      <h3>Project summary</h3>
    </template>
    All checks passed on the latest build.
    <template #footer>
      <VdButton size="sm">View details</VdButton>
    </template>
  </VdCard>
</template>
```
