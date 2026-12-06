---
name: vd-progress
export: VdProgress
docs: https://vd3.vanduo.dev/components/progress.md
---

<!-- api:begin (generated — do not edit) -->
# VdProgress

`import { VdProgress } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `value` | `number \| undefined` | No | — |
| `max` | `number \| undefined` | No | — |
| `indeterminate` | `boolean \| undefined` | No | — |
| `label` | `string \| undefined` | No | — |
| `variant` | `StatusVariant \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- `value` is divided by `max` (default `100`) and clamped to `0–100%` for both the `.vd-progress-fill` width and the displayed percentage (`Math.round`).
- When `indeterminate` is `true`, `aria-valuenow` and the inline fill width are omitted, and the visible `.vd-progress-label` span is hidden even if `label` is passed (`label` still populates `aria-label`).
- `label` sets `aria-label` (falling back to `"Progress"`) and renders `<span class="vd-progress-label">` formatted as `${label} — ${percent}%` in determinate mode.
- `variant` accepts `StatusVariant` (`"primary" | "secondary" | "success" | "warning" | "danger" | "info"`); `size` defaults to `"md"` (no size modifier class) and supports `"xs" | "sm" | "md" | "lg" | "xl"`.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdProgress } from "@vanduo-oss/vd3";

const uploaded = ref(65);
</script>

<template>
  <VdProgress :value="uploaded" :max="100" variant="success" label="Uploading" />
</template>
```
