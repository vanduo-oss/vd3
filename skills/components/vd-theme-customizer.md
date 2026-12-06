---
name: vd-theme-customizer
export: VdThemeCustomizer
docs: https://vd3.vanduo.dev/components/theme-customizer.md
---

<!-- api:begin (generated — do not edit) -->
# VdThemeCustomizer

`import { VdThemeCustomizer } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `title` | `string \| undefined` | No | Header title and accessible dialog label in `variant="studio"` (default `"Theme Customizer"`). |
| `showPalette` | `boolean \| undefined` | No | Render the palette-selection switch when multiple palettes are available. |
| `showFont` | `boolean \| undefined` | No | Render the font-family selector. |
| `showIconPack` | `boolean \| undefined` | No | Render the icon-pack selector when multiple icon packs are available. |
| `showMotion` | `boolean \| undefined` | No | Render the motion mode control (auto/full/reduce/off). |
| `showPrimaryMode` | `boolean \| undefined` | No | Render the Unified \| Split primary color scope toggle (`panel` & `studio`). |
| `palettes` | `readonly PaletteDef[] \| undefined` | No | Custom palette catalog. |
| `fonts` | `readonly FontDef[] \| undefined` | No | Custom font catalog. |
| `iconPacks` | `readonly IconPackDef[] \| undefined` | No | Custom icon-pack catalog. |
| `variant` | `ThemeCustomizerVariant \| undefined` | No | Presentation mode: `panel` (default), `swatches`, or `studio`. |
| `studioSize` | `StudioCustomizerSize \| undefined` | No | Initial / controlled size mode for `variant="studio"` (`full` default, or `compact`). |
| `persistStudioSize` | `boolean \| undefined` | No | Persist `Full` / `Compact` `studioSize` selection in `localStorage` (`false` default). |
| `studioSizeStorageKey` | `string \| undefined` | No | Optional custom `localStorage` key for `persistStudioSize` (defaults to `${getStoragePrefix()}studio-size`). |
| `studioAlign` | `StudioAlign \| undefined` | No | Alignment of `variant="studio"` along the host dock/navbar axis (`dock-end` default, `center`, or `trigger`). |
| `studioMotion` | `StudioMotion \| undefined` | No | Open/close motion sequence for `variant="studio"` (`spring` default). |
| `studioMotionSpeed` | `StudioMotionSpeed \| undefined` | No | Fibonacci duration multiplier for `variant="studio"` open/close motion (`1` default; `1 \| 2 \| 3 \| 5`). |
| `studioGlass` | `StudioGlass \| undefined` | No | Surface glass preset for `variant="studio"` (`oola-frost` default). |
| `showScheme` | `boolean \| undefined` | No | Render the `Light \| Dark \| System` color scheme switcher in `variant="studio"`. |
| `theme` | `ThemeMode \| undefined` | No | Optional controlled color scheme (`light` \| `dark` \| `system`). |
| `copyable` | `boolean \| undefined` | No | Render the `"Copy"` `setThemeDefaults(...)` snippet button in `variant="studio"`. |
| `swatches` | `readonly string[] \| undefined` | No | Restrict primary swatches (`swatches` fan and `studio` primary dial) to these keys. |
| `direction` | `SwatchFanDirectionOption \| undefined` | No | Unfold axis (`swatches` and `studio`). `auto` points away from nearest viewport edge. |
| `preview` | `boolean \| undefined` | No | Apply a primary hue, and a studio neutral, on hover and restore it if uncommitted (`swatches` and `studio`). |
| `primary` | `string \| undefined` | No | Optional controlled primary hue. |
| `neutral` | `string \| undefined` | No | Optional controlled neutral scale. |
| `primaryMode` | `PrimaryColorMode \| undefined` | No | Optional controlled primary scope (`unified` \| `split`). |
| `primaryLight` | `string \| undefined` | No | Optional controlled light-scheme primary readout for `split` mode. |
| `primaryDark` | `string \| undefined` | No | Optional controlled dark-scheme primary readout for `split` mode. |
| `favicon` | `boolean \| ThemeFaviconOptions \| undefined` | No | Synchronize `<link rel="icon">` dynamically with the active primary color. |

## Emits

| Event | Payload |
| --- | --- |
| `copy` | `snippet: string` |
| `reset` | `—` |
| `update:primary` | `value: string` |
| `update:neutral` | `value: string` |
| `update:primaryMode` | `value: PrimaryColorMode` |
| `update:studioSize` | `value: StudioCustomizerSize` |
| `update:theme` | `value: ThemeMode` |
| `select:primary` | `value: string` |
| `select:primaryMode` | `value: PrimaryColorMode` |
| `select:neutral` | `value: string` |
| `select:font` | `value: string` |
| `select:iconPack` | `value: string` |
| `select:radius` | `value: RadiusOption` |
| `select:motion` | `value: MotionMode` |
| `select:palette` | `value: string` |
| `select:theme` | `value: ThemeMode` |

## Slots

None.

## Exposed

| Member | Signature | Description |
| --- | --- | --- |
| `open` | `() => void` | — |
| `close` | `() => void` | — |
| `toggle` | `() => void` | — |
<!-- api:end -->

## Usage & gotchas

- Renders an inline trigger button and teleports the editor surface (`panel` default, `swatches` radial fan, or `studio` frosted modal) to `<body>`; closes on `Escape` or outside pointerdown via `useClickOutside` and also opens on the `window` event `vd:open-customizer`.
- Reads/writes shared `useThemePreference()`, `useIconPack()`, and `useMotion()` singletons by default; passing controlled props (`primary`, `neutral`, `primaryMode`, `theme`, `studioSize`) switches those controls to emitting `update:*` (note `theme` emits `update:theme` in both controlled and uncontrolled modes).
- `variant="studio"` animates open/close and `Full` ↔ `Compact` size switches via WAAPI (`studioMotion`, Fibonacci `studioMotionSpeed`), respects `useReducedMotion()`, and optionally persists `studioSize` in `localStorage` (`persistStudioSize`).
- `preview` (`true` by default) temporarily previews hovered primary/neutral swatches in `swatches`/`studio` and reverts on close if uncommitted; `favicon` dynamically syncs `<link rel="icon">` via `installThemeFavicon` (guarded for SSR).

## Minimal example

```vue
<script setup lang="ts">
import { VdThemeCustomizer } from "@vanduo-oss/vd3";
</script>

<template>
  <VdThemeCustomizer
    variant="studio"
    studio-glass="oola-frost"
    :copyable="true"
  />
</template>
```
