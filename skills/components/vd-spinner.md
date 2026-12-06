---
name: vd-spinner
export: VdSpinner
docs: https://vd3.vanduo.dev/components/spinner.md
---

<!-- api:begin (generated — do not edit) -->
# VdSpinner

`import { VdSpinner } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `size` | `Size \| undefined` | No | — |
| `variant` | `StatusVariant \| undefined` | No | — |
| `label` | `string \| undefined` | No | — |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Renders an inline `<span class="vd-spinner" role="status">` with a `.vd-visually-hidden` text span (`label || "Loading"`) and matching `aria-label`.
- Default `size` is `"md"` (omits any `vd-spinner-*` size class), and default `variant` is `undefined` (inherits current text color unless a `StatusVariant` is passed).
- Pure CSS spinner with no slots or icon dependency; use `VdPreloader` for a standalone loading block with visible text and light/dark themes, or `VdProgress` for determinate progress.

## Minimal example

```vue
<script setup lang="ts">
import { VdSpinner } from "@vanduo-oss/vd3";
</script>

<template>
  <VdSpinner size="lg" variant="primary" label="Saving changes…" />
</template>
```
