# components

## MODIFIED Requirements

### Requirement: vd-theme-customizer-component

`VdThemeCustomizer` MUST render a `.vd-theme-customizer` root with `.vd-theme-customizer-trigger` (`data-theme-customizer-trigger`, `aria-label`, `aria-expanded`) and support `variant` (`panel` | `swatches` | `studio`, default `panel`), `studioSize` (`full` | `compact`, default `full`), `studioAlign` (`dock-end` | `center` | `trigger`, default `dock-end`), `showScheme` (default `true`), `copyable` (default `true`), `Unified | Split` primary mode, and `:favicon`.

#### Scenario: swatch writes through the theme layer

- **GIVEN** an open customizer
- **WHEN** a primary swatch with key `indigo` is clicked
- **THEN** `<html>` carries `data-primary="indigo"`, `localStorage["vanduo-primary-color"]` is `indigo`, and the swatch has `is-active`

#### Scenario: panel is the default variant

- **GIVEN** `VdThemeCustomizer` mounted with no `variant`
- **WHEN** the trigger is clicked
- **THEN** a `.vd-theme-customizer-panel` opens, neither `.vd-theme-customizer-fan` nor `.vd-theme-customizer-studio` exists, and the trigger icon is `ph-paint-roller`

#### Scenario: swatches variant fans the restricted set

- **GIVEN** `variant="swatches"` with `:swatches="['blue', 'teal', 'pink']"`
- **WHEN** the trigger is clicked
- **THEN** a `.vd-theme-customizer-fan[role="listbox"]` holds exactly three `.tc-fan-item[role="option"]` blades in `PRIMARY_COLORS` order, no `.vd-theme-customizer-panel` exists, and the trigger icon is `ph-swatches`

#### Scenario: studio variant defaults to Full mode with 360-degree swatch rosettes and switches to Compact

- **GIVEN** `VdThemeCustomizer` mounted with `variant="studio"`
- **WHEN** the trigger is clicked
- **THEN** `.vd-theme-customizer-studio[role="dialog"]` opens in `Full` mode unfolding from behind the dock as a single `.vd-tc-studio-surface` morph anchored to the dock edge, a named Color System section housing `Unified | Split` and `Open Color | Fibonacci` switches, 24 primary and 12 neutral full-circle swatch blades, Typography/Radius/Motion visual demos, and a `Full | Compact` header switch that toggles Compact twin-ring mode

#### Scenario: studio variant writes preferences and emits selection events without auto-closing on pick

- **GIVEN** an open uncontrolled `variant="studio"` customizer
- **WHEN** a primary swatch, neutral swatch, `Split` primary mode, font card, radius card, and motion stop are clicked
- **THEN** `<html>` and singleton state update accordingly, `select:*` events are emitted, and the studio remains open until dismissed via Close, `Escape`, or outside click

#### Scenario: controlled mode does not write the singleton

- **GIVEN** `variant="swatches"` or `variant="studio"` with `:primary="'blue'"` bound
- **WHEN** the `teal` swatch is clicked
- **THEN** `update:primary` and `select:primary` are emitted with `teal`, `localStorage["vanduo-primary-color"]` is untouched, and the active swatch stays `blue` until the parent updates the prop

#### Scenario: preview restores on cancel

- **GIVEN** an open uncontrolled `swatches` fan or `studio` primary dial whose primary is `blue`
- **WHEN** the pointer enters the `pink` swatch and then leaves without clicking
- **THEN** `data-primary` is `pink` while hovered and back to `blue` after the pointer leaves

#### Scenario: neutral rosette previews on hover and commits on click

- **GIVEN** an open uncontrolled `variant="studio"` whose neutral is `slate`
- **WHEN** the pointer enters the `obsidian` neutral swatch and then leaves without clicking
- **THEN** `data-neutral` is `obsidian` while hovered and back to `slate` after the pointer leaves, `select:neutral` is not emitted for the hover, and a later click on `obsidian` sets `data-neutral` to `obsidian` and emits `select:neutral`

#### Scenario: controlled neutral hover does not write the singleton

- **GIVEN** `variant="studio"` with `:neutral="'slate'"` bound
- **WHEN** the pointer enters `obsidian` and the swatch is then clicked
- **THEN** hover emits `update:neutral` with `obsidian` and does not emit `select:neutral`, the click emits `select:neutral` with `obsidian`, and `localStorage["vanduo-neutral-color"]` stays untouched

#### Scenario: fan closes like the panel

- **GIVEN** an open fan or studio
- **WHEN** Escape is pressed, or a pointerdown lands outside the surface and trigger
- **THEN** the surface loses `is-open` and any uncommitted primary preview is restored

#### Scenario: palette section is opt-in

- **GIVEN** customizer instances with `show-palette` false vs true
- **WHEN** their panels or studios render
- **THEN** only the `show-palette` true instance contains the palette control, and choosing `fibonacci` sets `data-palette="fibonacci"`

#### Scenario: font select absorbs the font switcher

- **GIVEN** an open customizer
- **WHEN** the font control changes to a non-system font, then back to `system`
- **THEN** `data-font` is set on `<html>` and `vanduo-font-preference` tracks both writes

#### Scenario: close paths

- **GIVEN** an open panel or studio
- **WHEN** Escape is pressed (or the overlay/close button is clicked, or a pointerdown lands outside surface and trigger)
- **THEN** the surface loses `is-open` and the trigger reports `aria-expanded="false"`

#### Scenario: reset restores defaults

- **GIVEN** a customized primary, radius, font, and motion mode
- **WHEN** Reset is clicked
- **THEN** the singleton returns to `defaultPreference()` values, motion resets to `auto`, `reset` is emitted, and `data-*` attributes reflect defaults

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`VdThemeCustomizer` MUST render `.vd-theme-customizer` with `.vd-theme-customizer-trigger`, open on `vd:open-customizer`, expose `open`/`close`/`toggle`, optionally sync `<link rel="icon">` when `favicon` is set, and detach listeners on unmount.
- `panel` (default) renders `.vd-theme-customizer-overlay` and `.vd-theme-customizer-panel` (`role="dialog"`, `ph-paint-roller`) including the `Unified | Split` primary mode switch.
- `swatches` renders `.vd-theme-customizer-fan` (`role="listbox"`, `ph-swatches`) of hinged primary-only `.tc-fan-item` blades.
- `studio` renders `.vd-theme-customizer-studio` (`role="dialog"`, `ph-swatches`) whose single `.vd-tc-studio-surface` glides on one continuous `requestAnimationFrame` curve from the host `.vd-dock` / `.vd-navbar` edge (`610ms` open / `377ms` fold) into the dock-anchored Studio aligned per `studioAlign` (`dock-end` default, `center`, or `trigger`), with no ghost element. Header houses `Light | Dark | System` (`showScheme`), `Full | Compact` (`studioSize`, default `"full"`), `Copy` (`copyable`, generating a `setThemeDefaults(...)` snippet and emitting `copy`), Reset, and Close; named Color System section houses `Unified | Split` (with Sun/Moon dual-swatch readout in Split mode) and `Open Color | Fibonacci`; `Full` mode renders twin 360-degree golden-ratio flared-bulb SVG swatch rosettes with homogenous primary and neutral color circles plus rich Typography, Border Radius, and Motion visual demos, while `Compact` mode renders twin homogenous circular dot rings.

### Requirement: vd-dock-tint-mode

`VdDock` MUST accept a **`tintMode` prop (`surface` | `accent`, default `surface`)** controlling how `tint` is applied across `DOCK_TINTS` (including vivid hues `crimson`, `vermilion`, `gold`, `forest`, `cobalt`, and `deep-purple`).

#### Scenario: accent tint keeps the hue but not the surface

- **GIVEN** `VdDock` with `tint="blue"` and `tint-mode="accent"`
- **WHEN** the DOM is inspected
- **THEN** the root carries both `vd-dock-tint-blue` and `vd-dock-tint-accent`

#### Scenario: surface is the default tint mode

- **GIVEN** `VdDock` with `tint="blue"` and no `tint-mode`
- **WHEN** the DOM is inspected
- **THEN** the root carries `vd-dock-tint-blue` and does not carry `vd-dock-tint-accent`

#### Scenario: vivid tint applies dock tint class

- **GIVEN** `VdDock` with `tint="crimson"` and `tint-mode="accent"`
- **WHEN** the DOM is inspected
- **THEN** the root carries both `vd-dock-tint-crimson` and `vd-dock-tint-accent`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`surface` MUST paint the dock background from the tint hue; `accent` MUST add `.vd-dock-tint-accent` alongside `.vd-dock-tint-{hue}` so the pill renders as constant ink while `--vd-dock-tint` stays set for items and `#brand`. An out-of-range `tintMode` MUST fall back to `surface`, and `tintMode="accent"` without a `tint` MUST be a no-op. The package root MUST export `DOCK_TINT_MODES` and `DockTintMode` alongside the other `DOCK_*` constants and types.
