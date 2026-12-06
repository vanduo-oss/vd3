## MODIFIED Requirements

### Requirement: theme-data-from-generated-module

`src/composables/useTheme.ts` MUST source its built-in token data from `src/theme/generated/tokens.data.ts` and re-export `PALETTE_OPTIONS`, `PRIMARY_COLORS`, `NEUTRAL_COLORS`, `RADIUS_OPTIONS`, `FONT_OPTIONS`, `THEME_MODES`, `BuiltinPalette`, `Palette`, `PaletteDef`, `ColorDef`, `FontDef`, `ThemeDefaults`, `RadiusOption`, and `ThemeMode` from the package root.

#### Scenario: root exposes the token-data surface

- **GIVEN** the built package
- **WHEN** the root module is imported
- **THEN** the six option arrays are non-empty, `PALETTE_OPTIONS` includes `fibonacci`, and the type names resolve

#### Scenario: data is inlined, not imported

- **GIVEN** the emitted `dist/index.js`
- **WHEN** its bare module specifiers are inspected
- **THEN** `vue` is the only one

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The data MUST be inlined into the built lib bundle — `dist/index.js` SHALL NOT import any module other than `vue`.

### Requirement: vanduo-vue-plugin

`VanduoVue.install` MUST apply `options.themePersistence`, `options.storagePrefix`, `options.fontOptions`, `options.paletteOptions` (via `setPaletteOptions`), `options.iconPackOptions` (via `setIconPackOptions`), `options.defaultIconPack` (via `setDefaultIconPack`), `options.themeDefaults`, and `initMotion()` synchronously, with zero `window.Vanduo*` globals or IIFE loaders.

#### Scenario: install applies theme defaults

- **GIVEN** `app.use(VanduoVue, { themeDefaults: { PRIMARY_DARK: "blue" } })`
- **WHEN** `getThemeDefaults()` is read immediately after
- **THEN** `PRIMARY_DARK` is `blue`

#### Scenario: install applies storage prefix

- **GIVEN** `app.use(VanduoVue, { storagePrefix: "labs-" })`
- **WHEN** `getStoragePrefix()` is read immediately after
- **THEN** the prefix is `labs-`

#### Scenario: no runtime loader

- **GIVEN** the built package
- **WHEN** its exports and emitted bundle are inspected
- **THEN** `loadVanduoRuntime` is absent and no dynamic import of any framework runtime exists

#### Scenario: install registers external palettes and icon packs

- **GIVEN** `app.use(VanduoVue, { paletteOptions, iconPackOptions, defaultIconPack })`
- **WHEN** `getPaletteOptions()` and `getIconPackOptions()` are read
- **THEN** the registered custom palettes and icon packs are returned

## ADDED Requirements

### Requirement: pluggable-palette-and-icon-pack-registry

The package root MUST export `getPaletteOptions`, `setPaletteOptions`, `BUILTIN_ICON_PACK`, `useIconPack`, `getIconPackOptions`, `setIconPackOptions`, `getDefaultIconPack`, `setDefaultIconPack`, `setIconPack`, `resetIconPack`, and `resolveIcon` so consumers can plug in third-party palettes and icon packs without bundling third-party code in `@vanduo-oss/vd3`.

#### Scenario: built-in icon pack works without configuration

- **GIVEN** a clean app using `<VdIcon name="check" />` without registering any external pack
- **WHEN** `resolveIcon("check")` runs
- **THEN** it resolves from `BUILTIN_ICON_PACK` to a valid inline SVG descriptor

#### Scenario: runtime icon pack switching updates consumers

- **GIVEN** a registered custom icon pack via `setIconPackOptions`
- **WHEN** `setIconPack("custom")` is called
- **THEN** `useIconPack().activeIconPack.value` becomes `"custom"` and `resetIconPack()` restores the default
