## REMOVED Requirements

### Requirement: generated-color-partials

**Reason**: Replaced in v2.0.0 with Fibonacci-only built-in color partial generation.
**Migration**: Use `[data-palette="fibonacci"]` or plug external palettes via `paletteOptions`.

### Requirement: token-data-module

**Reason**: Replaced in v2.0.0 so `DEFAULTS.PALETTE` and `PALETTE_OPTIONS` reflect Fibonacci as the sole built-in palette.
**Migration**: Register extra palettes via `setPaletteOptions()` or `VanduoVue` `paletteOptions`.

## MODIFIED Requirements

### Requirement: dtcg-token-sources

The repo MUST hold the first-party DTCG token sources in `tokens/`: `primitive/color.fib.tokens.json`, `primitive/motion.tokens.json`, `primitive/scale.tokens.json`, `semantic/color.tokens.json`, and `customizer/options.json` (24 `primary` options, 12 `neutral` options, and the `fibonacci` built-in palette).

#### Scenario: token sources are well-formed

- **GIVEN** the committed files under `tokens/`
- **WHEN** the DTCG integrity spec walks every token leaf
- **THEN** each leaf has a non-empty `$type` and `$value`, and no token reference dangles

#### Scenario: customizer defaults are consistent

- **GIVEN** `tokens/customizer/options.json`
- **WHEN** its `defaults` block is checked against `palettes`, `primary`, `neutral`, `radius`, `fonts`, and `themeModes`
- **THEN** `primary` contains 24 hues, `neutral` contains 12 scales, every default names an existing option, and `palettes` contains `fibonacci`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Every DTCG leaf SHALL carry a non-empty `$type` and `$value`, every `{dot.path}` token reference SHALL resolve to an existing token, and every customizer default SHALL reference a declared option.

### Requirement: fibonacci-palette-generator

`scripts/generate-fib-palette.mjs` MUST generate `tokens/primitive/color.fib.tokens.json` with `FAMILIES.secondary` set to `goldenHue(5)` (seafoam teal), 0–9 monotonic lightness scales, valid in-gamut 6-digit hex colors, and at least 4.5:1 WCAG contrast for step-9/step-0 against white/black respectively.

#### Scenario: committed palette is reproducible

- **GIVEN** the committed `tokens/primitive/color.fib.tokens.json`
- **WHEN** `node scripts/generate-fib-palette.mjs` runs
- **THEN** the file's content is unchanged

#### Scenario: scales stay well-shaped

- **GIVEN** the committed Fibonacci palette
- **WHEN** the palette-contract spec checks every family
- **THEN** every family has a 0–9 scale plus the golden accent track, all values are 6-digit hex, and lightness decreases monotonically per scale

### Requirement: on-fill-foreground-tokens

The semantic token source and `css/core/tokens.css` MUST define `--vd-text-on-primary`, `--vd-text-on-primary-hover`, and `--vd-text-on-status`, guaranteeing at least 4.5:1 WCAG contrast across all 24 `PRIMARY_COLORS` in light and dark themes.

#### Scenario: default indigo rest uses dark ink

- **GIVEN** `:root` with no `data-primary` (indigo)
- **WHEN** `--vd-text-on-primary` is resolved
- **THEN** contrast against `--vd-color-primary` is at least 4.5:1

#### Scenario: yellow stays dark-ink in dark theme

- **GIVEN** `html[data-primary="yellow"][data-theme="dark"]`
- **WHEN** `--vd-text-on-primary` is resolved
- **THEN** it is black or near-black, not `--vd-color-white`

#### Scenario: status fills share one dark-ink token

- **GIVEN** the shipped success, warning, error, info, and secondary fills
- **WHEN** `--vd-text-on-status` is resolved
- **THEN** it is black or near-black and each pair meets >= 4.5:1

#### Scenario: deep vivid primaries use crisp white ink in light mode

- **GIVEN** `html[data-primary="crimson"]`, `html[data-primary="forest"]`, `html[data-primary="cobalt"]`, or `html[data-primary="deep-purple"]` in light mode
- **WHEN** `--vd-text-on-primary` is resolved against `--vd-color-primary`
- **THEN** it resolves to `--vd-color-white` and achieves at least 4.5:1 contrast

#### Scenario: all 24 primaries meet AA contrast in dark and light themes

- **GIVEN** every hue in `PRIMARY_COLORS` in the built-in `fibonacci` palette
- **WHEN** rest and hover primary fills are evaluated in light and dark modes
- **THEN** every combination meets at least 4.5:1 WCAG contrast

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Hue and theme overrides MUST be token-driven (`html[data-primary="…"]` and `[data-theme="dark"]`). Bright primaries MUST resolve `--vd-text-on-primary` to black or near-black in both light and dark. Dark theme MUST NOT reset a bright fill's on-primary ink to white. `--vd-text-inverse` MUST remain the dark-surface inverse token and MUST NOT be the on-fill contract.

## ADDED Requirements

### Requirement: fibonacci-color-partials

`scripts/build-tokens.mjs` MUST emit `css/core/generated/colors-fib-base.css` (raw `--vd-fib-*` 0–9 scales as literal hex values) and `css/core/generated/colors-palette.css` (the active `--vd-*` layer defaulting to Fibonacci, plus a `[data-palette="fibonacci"]` selector block).

#### Scenario: Fibonacci palette block exists and is default

- **GIVEN** a completed token build
- **WHEN** `css/core/generated/colors-palette.css` is read
- **THEN** the `:root` active layer binds `--vd-primary-5` to `var(--vd-fib-primary-5)` and `[data-palette="fibonacci"]` declares the matching scale bindings

#### Scenario: golden accent track is Fibonacci-only

- **GIVEN** the generated partials
- **WHEN** the golden accent track (`--vd-golden-*`) is inspected
- **THEN** raw values exist in the `--vd-fib-*` namespace and the active layer binds `--vd-golden-*` to `var(--vd-fib-golden-*)`

### Requirement: fibonacci-token-data-module

`scripts/build-tokens.mjs` MUST emit `src/theme/generated/tokens.data.ts` exporting `PALETTE_OPTIONS`, `PRIMARY_COLORS`, `NEUTRAL_COLORS`, `RADIUS_OPTIONS`, `FONT_OPTIONS`, `THEME_MODES`, `DEFAULTS`, and `tokens`, with `DEFAULTS.PALETTE === "fibonacci"` and `PALETTE_OPTIONS` containing `fibonacci`.

#### Scenario: export surface parity

- **GIVEN** a completed token build
- **WHEN** `src/theme/generated/tokens.data.ts` is imported
- **THEN** all named exports exist, `PALETTE_OPTIONS` includes `fibonacci`, `DEFAULTS.PALETTE === "fibonacci"`, and `tokens` contains only resolved literal values

#### Scenario: active scale resolves to Fibonacci literals

- **GIVEN** the `tokens` map from the generated module
- **WHEN** `--vd-primary-5` and `--vd-fib-primary-5` are compared
- **THEN** `--vd-primary-5` equals `--vd-fib-primary-5`
