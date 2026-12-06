---
name: vd-avatar
export: VdAvatar
docs: https://vd3.vanduo.dev/components/avatar.md
---

<!-- api:begin (generated — do not edit) -->
# VdAvatar

`import { VdAvatar } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `src` | `string \| undefined` | No | — |
| `alt` | `string \| undefined` | No | — |
| `initials` | `string \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `variant` | `Variant \| undefined` | No | — |
| `shape` | `Shape \| undefined` | No | — |
| `status` | `"online" \| "offline" \| "away" \| "busy" \| undefined` | No | — |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Display fallback order is `src` image -> `initials` -> `"?"` placeholder. If `src` fails to load (`@error`), it falls back to `initials` (or `"?"`), and updating `src` resets the error state.
- Accessibility adapts automatically: when `<img>` renders, it carries `alt`; in fallback mode, the wrapper gets `role="img"` and `:aria-label="alt || initials || 'Avatar'"` while the `"?"` glyph is `aria-hidden="true"`.
- Unlike `StatusVariant` components that use only `"danger"`, `VdAvatar`'s `variant` prop accepts both `"error"` and `"danger"` alongside `"primary"`, `"secondary"`, `"success"`, `"warning"`, and `"info"`.
- Optional `status` (`"online" | "offline" | "away" | "busy"`) adds an indicator dot with `aria-label="Status: <status>"`.

## Minimal example

```vue
<script setup lang="ts">
import { VdAvatar } from "@vanduo-oss/vd3";
</script>

<template>
  <VdAvatar
    src="/avatars/ada.jpg"
    alt="Ada Lovelace"
    initials="AL"
    size="lg"
    status="online"
  />
</template>
```
