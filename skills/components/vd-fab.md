---
name: vd-fab
export: VdFab
docs: https://vd3.vanduo.dev/components/fab.md
---

<!-- api:begin (generated — do not edit) -->
# VdFab

`import { VdFab } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `variant` | `Variant \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `extended` | `boolean \| undefined` | No | — |
| `glass` | `boolean \| undefined` | No | — |
| `position` | `Position \| undefined` | No | — |
| `label` | `string \| undefined` | No | Visible text for the extended (pill) mode; also the fallback aria-label. |
| `ariaLabel` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `click` | `event: MouseEvent` |

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `(() => unknown) \| undefined` |
| `actions` | `(() => unknown) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Always pass `ariaLabel` (or `label`) for icon-only buttons so the `<button>` has an accessible name; `label` text is only rendered visibly inside the button when `extended` is `true`.
- Providing `#actions` switches `VdFab` into speed-dial menu mode: a `.vd-fab-menu` wrapper receives `position` classes instead of the button, toggles `is-open`/`aria-expanded` on click, and closes on `Escape` or outside clicks.
- Give speed-dial buttons inside `#actions` `.vd-fab` (for example `<VdFab size="sm">`) or `.vd-fab-action` so the CSS staggered entrance and sizing rules apply.
- `position` (`"bottom-right" | "bottom-left" | "top-right" | "top-left" | "center"`) applies `position: fixed`; `variant="error"` aliases `.vd-fab-danger`.

## Minimal example

```vue
<script setup lang="ts">
import { VdFab, VdIcon } from "@vanduo-oss/vd3";
</script>

<template>
  <VdFab position="bottom-right" aria-label="Quick actions">
    <VdIcon name="plus" />
    <template #actions>
      <VdFab size="sm" variant="secondary" aria-label="New note">
        <VdIcon name="note" size="sm" />
      </VdFab>
      <VdFab size="sm" variant="success" aria-label="Upload file">
        <VdIcon name="upload" size="sm" />
      </VdFab>
    </template>
  </VdFab>
</template>
```
