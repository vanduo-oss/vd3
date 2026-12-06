---
name: vd-menu
export: VdMenu
docs: https://vd3.vanduo.dev/components/menu.md
---

<!-- api:begin (generated — do not edit) -->
# VdMenu

`import { VdMenu } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `label` | `string` | Yes | — |
| `items` | `readonly MenuItem[]` | Yes | — |
| `align` | `"start" \| "end" \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `select` | `value: string` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Delegates toggle, outside-click dismissal, viewport-overflow placement (`vd-dropdown-menu-end`/`-start`/`-top`), `ArrowUp`/`ArrowDown`/`Home`/`End`/`Escape` navigation, and 500ms typeahead to `useDropdown`.
- On item selection, `useDropdown` marks the item `.active.is-active`, closes the menu, restores focus to the toggle, and replaces the `<button>` toggle's `textContent` with the selected item's label.
- Items without `href` call `event.preventDefault()` and emit `select` with `item.value ?? item.label`; items with `href` navigate normally while still emitting `select`.
- Set `divider: true` to render a `role="separator"` divider; note that the `MenuItem` TypeScript shape still requires `label` (e.g. `{ label: "", divider: true }`).

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdMenu } from "@vanduo-oss/vd3";

const lastAction = ref("None");
const items = [
  { label: "Duplicate", value: "duplicate" },
  { label: "Documentation", href: "#docs" },
  { label: "", divider: true },
  { label: "Archive", value: "archive", disabled: true },
] as const;

function onSelect(value: string): void {
  lastAction.value = value;
}
</script>

<template>
  <VdMenu label="Actions" :items="items" align="end" @select="onSelect" />
  <p>Selected: {{ lastAction }}</p>
</template>
```
