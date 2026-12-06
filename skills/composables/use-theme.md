---
name: use-theme
export: useTheme
docs: https://vd3.vanduo.dev/guides/theme-customizer.md
---

<!-- api:begin (generated — do not edit) -->
# useTheme

Module: `src/composables/useTheme.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `FONT_OPTIONS` | `readonly FontDef[]` | — |
| `NEUTRAL_COLORS` | `readonly ColorDef[]` | — |
| `PALETTE_OPTIONS` | `readonly PaletteDef[]` | — |
| `PRIMARY_COLORS` | `readonly ColorDef[]` | — |
| `RADIUS_OPTIONS` | `readonly RadiusOption[]` | — |
| `THEME_MODES` | `readonly ThemeMode[]` | — |
| `tokens` | `Readonly<Record<string, string>>` | — |
| `PRIMARY_COLOR_MODES` | `readonly PrimaryColorMode[]` | — |
| `DEFAULTS` | `ThemeDefaults` | — |
| `getDefaultPrimaryMode` | `() => PrimaryColorMode` | — |
| `setDefaultPrimaryMode` | `(mode: PrimaryColorMode) => PrimaryColorMode` | — |
| `getPaletteOptions` | `() => readonly PaletteDef[]` | — |
| `setPaletteOptions` | `(options: readonly PaletteDef[]) => readonly PaletteDef[]` | — |
| `getFontOptions` | `() => readonly FontDef[]` | — |
| `setFontOptions` | `(options: readonly FontDef[]) => readonly FontDef[]` | — |
| `getThemeDefaults` | `() => ThemeDefaults` | — |
| `setThemeDefaults` | `(overrides: ThemeDefaultsInput) => ThemeDefaults` | — |
| `DEFAULT_STORAGE_PREFIX` | `"vanduo-"` | — |
| `setThemePersistence` | `(enabled: boolean) => void` | — |
| `getThemePersistence` | `() => boolean` | — |
| `getStoragePrefix` | `() => string` | — |
| `setStoragePrefix` | `(prefix: string) => string` | — |
| `resolveEffectiveScheme` | `(theme: ThemeMode) => "light" \| "dark"` | — |
| `defaultPrimary` | `(theme: ThemeMode) => string` | Default primary depends on the effective light/dark scheme. |
| `defaultPreference` | `() => ThemePreference` | — |
| `defaultPrimaryScope` | `() => PrimaryScopeState` | — |
| `loadPreference` | `() => ThemePreference` | — |
| `applyPreference` | `(prefs: ThemePreference, options?: ApplyPreferenceOptions \| undefined) => void` | — |
| `persistPreference` | `(prefs: ThemePreference) => void` | — |
| `isDefaultPrimary` | `(primary: string) => boolean` | — |
| `useThemePreference` | `() => ThemePreferenceApi` | — |

## Types

- `BuiltinPalette`: `"fibonacci"`
- `ColorDef`: `ColorDef`
- `FontDef`: `FontDef`
- `MotionModeOption`: `MotionModeOption`
- `Palette`: `string`
- `PaletteDef`: `PaletteDef`
- `RadiusOption`: `RadiusOption`
- `ThemeMode`: `ThemeMode`
- `PrimaryColorMode`: `PrimaryColorMode` — Primary color scope across Light and Dark themes: - `unified` (default): one chosen primary hue applies across both Light and Dark. - `split`: Light and Dark remember independent primary hues (`light` / `dark`).
- `PrimaryScopeState`: `PrimaryScopeState`
- `ThemeDefaults`: `ThemeDefaults`
- `ThemeDefaultsInput`: `ThemeDefaultsInput`
- `ThemePreference`: `ThemePreference`
- `ApplyPreferenceOptions`: `ApplyPreferenceOptions`
- `ThemePreferenceApi`: `ThemePreferenceApi`
<!-- api:end -->

## Usage & gotchas

- **Export name is `useThemePreference`**: The module `useTheme.ts` exports `useThemePreference()` (not `useTheme`). It returns the shared reactive `state` (`palette`, `theme`, `primary`, `neutral`, `radius`, `font`), `primaryScope`, setters, and `reset()`.
- **Configure defaults/storage before first call**: Call `setStoragePrefix(...)` (default `"vanduo-"`), `setThemePersistence(false)`, `setThemeDefaults(...)`, `setPaletteOptions(...)` (throws on empty array), or `setFontOptions(...)` before `useThemePreference()` initializes the singleton; otherwise initial load reads from `localStorage` under the default prefix.
- **Unified vs. split primary colors**: In `"unified"` mode (default), an un-customized primary auto-swaps between `PRIMARY_LIGHT` and `PRIMARY_DARK` when switching light/dark schemes. Call `setPrimaryMode("split")` and `setSchemePrimaries({ light, dark })` to keep independent primary colors per scheme.
- **DOM attributes & CSS variables**: Writes `data-palette`, `data-primary`, `data-neutral`, `data-radius`, `data-font`, `--vd-radius-scale`, and `--vd-font-family-*` onto `<html>`, and removes `data-theme` when `theme === "system"`.
- **SSR & singleton caveat**: `state` and `primaryScope` live at module scope (bypassing `localStorage` and DOM writes when `window` is undefined); avoid mutating theme state per-request on the server. Inside component `setup()`, a ref-counted `prefers-color-scheme: dark` listener attaches on `onMounted` and detaches on `onBeforeUnmount`.

## Minimal example

```vue
<script setup lang="ts">
import { useThemePreference } from "@vanduo-oss/vd3";

const { state, setTheme, setPrimary, reset } = useThemePreference();
</script>

<template>
  <div>
    <p>Theme: {{ state.theme }} · Primary: {{ state.primary }}</p>
    <button type="button" @click="setTheme(state.theme === 'dark' ? 'light' : 'dark')">
      Toggle scheme
    </button>
    <button type="button" @click="setPrimary('blue')">Use blue primary</button>
    <button type="button" @click="reset">Reset</button>
  </div>
</template>
```
