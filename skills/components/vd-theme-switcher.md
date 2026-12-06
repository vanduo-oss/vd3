---
name: vd-theme-switcher
export: VdThemeSwitcher
docs: https://vd3.vanduo.dev/components/theme-switcher.md
---

<!-- api:begin (generated — do not edit) -->
# VdThemeSwitcher

`import { VdThemeSwitcher } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `menu` | `boolean \| undefined` | No | Icon-menu variant (recommended for navbars). When false, a single cycling button is rendered. |
| `align` | `"start" \| "end" \| undefined` | No | Menu alignment: "end" aligns the dropdown to the toggle's trailing edge. |

## Emits

| Event | Payload |
| --- | --- |
| `change` | `mode: ThemeMode` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Reads and mutates `theme` on the shared `useThemePreference()` singleton (`system` | `light` | `dark`), so changes automatically stay in sync with `VdThemeCustomizer` and `data-theme`.
- Defaults to `menu: true` (`role="menu"` with `menuitemradio` buttons, ideal for navbars; use `align="end"` near the right edge). Set `:menu="false"` for a single button that cycles `system -> light -> dark`.
- Built-in keyboard and a11y support: `ArrowDown` opens the menu and focuses the active option, `ArrowUp`/`ArrowDown` move between options, and `Escape` closes and restores focus to the toggle button.
- SSR-safe: outside-click listener registration on `document` is guarded in `onMounted` / `onBeforeUnmount`.

## Minimal example

```vue
<script setup lang="ts">
import { VdThemeSwitcher } from "@vanduo-oss/vd3";
</script>

<template>
  <VdThemeSwitcher align="end" />
</template>
```
