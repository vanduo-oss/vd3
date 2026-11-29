# Theme Customizer `studio` Variant (`Full` & `Compact`), `Unified | Split` Primary Mode, Favicon/Brand Sync & Expanded Scales

## Why

`VdThemeCustomizer` previously offered two presentations:
1. `variant="panel"` — a 320px sidebar/dropdown editor.
2. `variant="swatches"` — a primary-only half-circle fan hinged at the trigger.

Navbar and Oola-dock shells need a third flagship presentation — **`variant="studio"` ("Studio Unfold")** — plus richer theme-runtime capabilities:
1. **Smooth Host-Bar Clone Unfold**: Clicking `.vd-theme-customizer-trigger` morphs one glass surface (`.vd-tc-studio-surface`): a dock-themed thin line emerges from behind the host `.vd-dock` / `.vd-navbar` (never longer than the Studio is wide) and grows into the dock-anchored Studio modal/card on a single continuous timeline.
2. **`Full | Compact` Studio Modes**: Defaulting to **`Full`** (`min(94vw, 74rem)` XL modal), Primary (24) and Neutral (12) options unfold as twin 360-degree frosted-glass swatch-blade rosettes alongside rich visual mini-demos for Typography, Border Radius, and Motion; toggling **`Compact`** switches to the sleek `28rem` twin-ring card.
3. **`Unified | Split` Primary Color Scope**: Apps like `vd3-docs` use independent Light (`black`) and Dark (`cyan`) primaries, which previously confused users when switching themes. Promoting `PrimaryColorMode = "unified" | "split"` into `useThemePreference()` and exposing a `Unified | Split` toggle (with a Sun/Moon dual-swatch readout) in both `studio` and `panel` makes Light/Dark primary behavior explicit and user-controllable.
4. **Expanded 24 Primary / 12 Neutral Scales & Favicon/Brand Sync**: Adds 6 vivid primaries (`crimson`, `vermilion`, `gold`, `forest`, `cobalt`, `deep-purple`), 6 temperature neutrals (`obsidian`, `graphite`, `mist`, `ash`, `taupe`, `sand`), `--vd-brand-*` tokens, and `useThemeFavicon()` + `:favicon` on `VdThemeCustomizer`.

## What Changes

- **Expanded Token & CSS Scales**: 24 `PRIMARY_COLORS`, 12 `NEUTRAL_COLORS`, expanded `DOCK_TINTS` (14), WCAG >= 4.5:1 `--vd-text-on-primary` rules, and `--vd-brand-lobe-*` / `--vd-brand-ring` / `--vd-brand-stroke` tokens.
- **`Unified | Split` Primary Mode (`useTheme.ts`)**: `PrimaryColorMode` (`"unified" | "split"`, default `"unified"`), `{prefix}primary-mode`, `{prefix}primary-color-light`, `{prefix}primary-color-dark`, `setPrimaryMode()`, and `primaryLight` / `primaryDark` state fields.
- **`useThemeFavicon` Composable & `:favicon` Prop**: Reactive SVG `<link rel="icon">` synchronization from live theme tokens with strict CSS color sanitization.
- **`VdThemeCustomizer` `variant="studio"`**:
  - `ThemeCustomizerVariant = "panel" | "swatches" | "studio"` and `StudioCustomizerSize = "full" | "compact"` (default `"full"`).
  - Named **Color System** section containing both `Unified | Split` and `Open Color | Fibonacci` switches (with `Unified | Split` also in `panel`).
  - Single-surface continuous rAF dock-emerging line -> studio morph choreography.
  - Full-mode 360-degree swatch-blade rosettes + rich Typography, Border Radius, and Motion mini-demos.

## Capabilities

### New Capabilities

- _None._ Additive extensions to existing capabilities.

### Modified Capabilities

- `design-tokens`: 24 primary colors, 12 neutral colors, `--vd-brand-*` semantic brand tokens, and WCAG >= 4.5:1 foreground rules.
- `theme-runtime`: `PrimaryColorMode` (`"unified" | "split"`) in `useThemePreference` and `useThemeFavicon` composable.
- `components`: `VdThemeCustomizer` `variant="studio"`, `studioSize` (`"full" | "compact"`), `Unified | Split` UI, `:favicon`, and expanded `DOCK_TINTS`.
- `css-distribution`: bundled `.vd-theme-customizer-studio` / `.vd-tc-studio-*` classes and Fibonacci motion token compliance.
