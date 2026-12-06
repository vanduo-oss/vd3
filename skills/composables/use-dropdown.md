---
name: use-dropdown
export: useDropdown
docs: https://vd3.vanduo.dev/components/dropdown.md
---

<!-- api:begin (generated — do not edit) -->
# useDropdown

Module: `src/composables/useDropdown.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useDropdown` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => UseDropdownController` | Ports framework/js/components/dropdown.js (369 lines) — wires every `.vd-dropdown` container inside `root` with the full vanilla dropdown behavior: toggle ARIA (`aria-haspopup`, `aria-expanded`) and menu ARIA (`role="menu"`, `aria-hidden`); click toggling that adds/removes `is-open` on both the container and the menu; opening closes the OTHER dropdowns this instance wired and focuses the first non-disabled item; closing restores focus to the toggle; outside-click closes; auto-placement that resets and re-adds `vd-dropdown-menu-end` / `-start` / `-top` from viewport overflow while honoring explicit `vd-dropdown-dropup` / `-dropright` / `-dropleft` wrappers; the full keyboard set (Enter/Space/ArrowDown open, ArrowDown/ ArrowUp cycle item focus while open, Home/End jump, Escape closes with refocus, printable keys drive a 500 ms typeahead buffer focusing the first item whose text starts with the buffer, Enter/Space on a focused item selects it); item selection (click or Enter/Space) marking the item `active`/`is-active`, updating a button toggle's label to the item text, closing, and dispatching a bubbling `dropdown:select` CustomEvent with `{ item, value }` (`data-value` falling back to text). Disabled items (`.disabled` / `.is-disabled`) are excluded from focus and selection. Deliberate adaptations from the vanilla source: - Click and keydown are DELEGATED on each `.vd-dropdown` container rather than bound per-toggle / per-item, so `v-for` re-renders of the items do not strand listeners (design decision 5). This also fixes a latent gap in the source, which bound the keydown handler only to the toggle and so never received Arrow/Home/End/Escape/typeahead while an item was focused. Ownership is scoped with `closest('.vd-dropdown')` so nested dropdowns are handled by their own runtime, not an ancestor's. - "Close others" is scoped to the dropdowns THIS instance wired (sibling `useDropdown` instances stay isolated) and does not refocus their toggles; outside-click closes without refocus either — refocus is reserved for the intentional Escape / selection / `controller.close` paths the spec calls out. - `aria-haspopup` is only defaulted to `"true"` when the toggle does not already declare it, so component-authored values (e.g. `VdMenu`'s `aria-haspopup="menu"`) are preserved. Dropped vanilla-layer concepts: document-wide auto-init, the instances registry, `Vanduo.register`, and the `window.VanduoDropdown` global. |

## Types

- `UseDropdownController`: `UseDropdownController` — Controller returned by `useDropdown` (vd3 extension — the old shim returned `void`, so call sites that discard the result port unchanged; `VdMenu` discards it). Replaces the vanilla `VanduoDropdown.open` / `.close` document-wide selector convenience.
<!-- api:end -->

## Usage & gotchas

- Scans `root` (including `root` itself if it matches `.vd-dropdown`) on mount for `.vd-dropdown` containers with direct `.vd-dropdown-toggle` and `.vd-dropdown-menu` descendants; nested `.vd-dropdown`s are isolated to their own runtime via `closest(".vd-dropdown")`.
- Click and keydown handlers are delegated on `.vd-dropdown`, so `v-for` updates to `.vd-dropdown-item` children work without re-wiring; disabled items (`.disabled` / `.is-disabled`) are skipped by focus and selection.
- Opening adds `is-open` on both `.vd-dropdown` and `.vd-dropdown-menu`, closes sibling dropdowns wired by the same `useDropdown` instance, computes viewport placement classes (`vd-dropdown-menu-start`, `vd-dropdown-menu-end`, `vd-dropdown-menu-top`, honoring `vd-dropdown-dropup`/`-dropright`/`-dropleft`), and focuses the first enabled item.
- Selecting an item sets `active is-active`, overwrites `<button>` / `.btn` toggle `textContent` with the item text (keep icons outside a plain `.vd-dropdown-toggle` button if you don't want them replaced), closes and refocuses the toggle, and dispatches bubbling `dropdown:select` (`{ item, value }`); `onUnmounted` removes container and `document` listeners plus typeahead timers.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useDropdown } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const { close } = useDropdown(root);

function onSelect(e: Event) {
  const { value } = (e as CustomEvent<{ value: string }>).detail;
  console.log("Chosen:", value);
}
</script>

<template>
  <div ref="root" class="vd-dropdown" @dropdown:select="onSelect">
    <button type="button" class="vd-btn vd-dropdown-toggle">Choose</button>
    <div class="vd-dropdown-menu">
      <button type="button" class="vd-dropdown-item" data-value="edit">Edit</button>
      <button type="button" class="vd-dropdown-item" data-value="archive">Archive</button>
      <button type="button" class="vd-dropdown-item is-disabled">Delete</button>
    </div>
  </div>
</template>
```
