# theme-runtime Specification

## Purpose
Theme defaults, preference persistence, `VanduoVue` plugin, and the `useThemePreference` singleton.
## Requirements
### Requirement: theme-data-from-generated-module

`src/composables/useTheme.ts` MUST source its token data from the generated
`src/theme/generated/tokens.data.ts` (no `@vanduo-oss/core` import anywhere
in the repo) and SHALL re-export that surface so the package root exposes
`PALETTE_OPTIONS`, `PRIMARY_COLORS`, `NEUTRAL_COLORS`, `RADIUS_OPTIONS`,
`FONT_OPTIONS`, `THEME_MODES`, and the `ColorDef` / `FontDef` / `PaletteDef`
/ `ThemeDefaults` / `RadiusOption` / `ThemeMode` / `Palette` types with the
old `@vanduo-oss/core` names.

#### Scenario: root exposes the token-data surface

- **GIVEN** the built package
- **WHEN** the root module is imported
- **THEN** the six option arrays are non-empty, `PALETTE_OPTIONS` includes
  `open-color` and `fibonacci`, and the type names resolve

#### Scenario: data is inlined, not imported

- **GIVEN** the emitted `dist/index.js`
- **WHEN** its bare module specifiers are inspected
- **THEN** `vue` is the only one

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The data MUST be inlined into the built lib
bundle — `dist/index.js` SHALL NOT import any module other than `vue`.

### Requirement: theme-preference-model

The theme layer MUST carry the old vue package's preference model unchanged.

#### Scenario: apply sets the attribute contract

- **GIVEN** a preference of palette `fibonacci`, theme `dark`, radius `0.25`
- **WHEN** `applyPreference()` runs in jsdom
- **THEN** `<html>` carries `data-palette="fibonacci"`,
  `data-theme="dark"`, `data-radius="0.25"`, and
  `--vd-radius-scale: 0.25`

#### Scenario: system values remove attributes

- **GIVEN** a preference with `theme: "system"` and `font: "system"`
- **WHEN** `applyPreference()` runs
- **THEN** `data-theme` and `data-font` are absent from `<html>`

#### Scenario: invalid stored values fall back to defaults

- **GIVEN** localStorage containing an unknown palette under
  `vanduo-palette`
- **WHEN** `loadPreference()` runs
- **THEN** the returned palette is the default, not the stored garbage

#### Scenario: overrides shallow-merge

- **GIVEN** `setThemeDefaults({ PRIMARY_DARK: "blue" })`
- **WHEN** `getThemeDefaults()` is read
- **THEN** `PRIMARY_DARK` is `blue` and all other keys keep the generated
  baseline values

#### Scenario: custom storage prefix remaps keys

- **GIVEN** `setStoragePrefix("ts-school-")` before any theme read
- **WHEN** `persistPreference()` writes a preference
- **THEN** values land under `ts-school-palette` (and the other five
  `ts-school-*` keys), not under `vanduo-*`

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The theme layer MUST carry the old vue package's preference model unchanged:
`getThemeDefaults()` / `setThemeDefaults(overrides)` (shallow merge over the
generated baseline, copy-on-read), `defaultPreference()`, `loadPreference()`
(validating stored values against the option lists), `applyPreference()`
(setting `data-palette`, `data-primary`, `data-neutral`, `data-radius`,
`--vd-radius-scale`, and removing `data-font`/`data-theme` for the
`system` values), `persistPreference()`, `defaultPrimary(theme)` (system
scheme resolved via `prefers-color-scheme`), and `isDefaultPrimary()`.
Storage SHALL default to the `vanduo-*` localStorage keys (`vanduo-palette`,
`vanduo-primary-color`, `vanduo-neutral-color`, `vanduo-radius`,
`vanduo-font-preference`, `vanduo-theme-preference`). The package MUST also
export `getStoragePrefix()` / `setStoragePrefix(prefix)` so consumers MAY
remap those six keys by replacing the `vanduo-` prefix (suffixes unchanged)
before the theme model first reads storage. Every storage or DOM access MUST
be client-guarded (SSR-safe, storage failures swallowed).

### Requirement: theme-bridge

`useThemeBridge(mode)` MUST carry unchanged: given an app-owned
`Ref<ThemeMode>`, it SHALL re-apply the full preference (including
re-derived default primary) on mount and on every ref change, driving the
same `data-theme` contract.

#### Scenario: bridge follows the app ref

- **GIVEN** a mounted harness bridging a ref initialized to `light`
- **WHEN** the ref changes to `dark`
- **THEN** `<html>` gains `data-theme="dark"` and the default primary is
  re-derived for the dark scheme

### Requirement: vanduo-vue-plugin

The package MUST export a Vue plugin named `VanduoVue` whose `install`
applies `options.themePersistence`, `options.storagePrefix` (via `setStoragePrefix`),
`options.fontOptions` (via `setFontOptions`), `options.themeDefaults` (via `setThemeDefaults`),
and initializes motion (`initMotion()`, applying `options.motion` with `{ persist: false }`
only when `themePersistence` is false or no stored user motion preference exists) synchronously.
The old `loadVanduoRuntime` export and all IIFE-loading machinery MUST NOT exist; installing
the plugin SHALL NOT touch `window.Vanduo*` or import `@vanduo-oss/framework`.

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
- **THEN** `loadVanduoRuntime` is absent and no dynamic import of any
  framework runtime exists

### Requirement: theme-preference-singleton

The theme layer MUST export `useThemePreference()` — a module-scope
reactive singleton (useToast pattern; no pinia) that is the de-pinia'd
replacement for vd2's theme store and the shared state behind
`VdThemeSwitcher` and `VdThemeCustomizer`.

#### Scenario: singleton is shared

- **GIVEN** two components calling `useThemePreference()`
- **WHEN** one calls `setPrimary("indigo")`
- **THEN** the other observes `primary === "indigo"` reactively, `<html>`
  carries `data-primary="indigo"`, and
  `localStorage["vanduo-primary-color"]` is `indigo`

#### Scenario: lazy client initialization

- **GIVEN** localStorage seeded with `vanduo-radius: "0.25"`
- **WHEN** `useThemePreference()` is first called in a client harness
- **THEN** the state reflects the stored radius, and merely importing the
  package root touched neither storage nor DOM

#### Scenario: reset restores defaults

- **GIVEN** a customized singleton state
- **WHEN** `reset()` runs
- **THEN** the fields equal `defaultPreference()` and the `data-*`
  attributes and storage reflect the defaults

#### Scenario: system preference tracking

- **GIVEN** the singleton at `theme: "system"` with a mounted consumer
- **WHEN** the `prefers-color-scheme: dark` media query flips to matching
- **THEN** the preference is re-applied for the dark scheme (default
  primary re-derived), and after the last consumer unmounts the media
  listener is detached

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

It SHALL lazily initialize
from `loadPreference()` on first client call (SSR-safe: no storage or DOM
access at import time; the documented process-global caveat applies) and
expose the six reactive preference fields (`palette`, `theme`, `primary`,
`neutral`, `radius`, `font`) plus setter verbs mirroring vd2's store API
— `setTheme`, `setPalette`, `setPrimary`, `setNeutral`, `setRadius`,
`setFont`, and `reset` (restoring `defaultPreference()`). Every setter
MUST route through the existing `applyPreference()` and
`persistPreference()` so the `data-*` attribute contract and storage keys
(default `vanduo-*`, or the configured `storagePrefix`) stay the single
source of truth; `setTheme` SHALL re-derive
the default primary per the existing `defaultPrimary` rules. While the
preference is `system`, the singleton MUST track
`prefers-color-scheme` changes and re-apply — the media listener is
refcounted (attached with the first consumer mount, detached when the
last unmounts).

