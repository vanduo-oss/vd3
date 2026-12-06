---
name: vd-preloader
export: VdPreloader
docs: https://vd3.vanduo.dev/components/preloader.md
---

<!-- api:begin (generated — do not edit) -->
# VdPreloader

`import { VdPreloader } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `variant` | `Variant \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `theme` | `Theme \| undefined` | No | — |
| `text` | `string \| undefined` | No | — |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- `variant` uses `"error"` (`"primary" | "secondary" | "success" | "warning" | "error" | "info"`), unlike `StatusVariant` components that use `"danger"`.
- `theme` defaults to `"light"` (`.vd-preloader-light` on `.vd-preloader-container`); pass `theme="dark"` when rendering over dark surfaces.
- Exposes `role="status"` and `aria-live="polite"` on `.vd-preloader-container`, but omits any label element when `text` is empty—pass `text` (or provide surrounding status text) so screen readers announce what is loading.
- Pure CSS spinner block; use `VdSpinner` for compact inline/button loading indicators or `VdProgress` when completion percentage is known.

## Minimal example

```vue
<script setup lang="ts">
import { VdPreloader } from "@vanduo-oss/vd3";
</script>

<template>
  <VdPreloader variant="primary" size="lg" text="Loading workspace…" />
</template>
```
