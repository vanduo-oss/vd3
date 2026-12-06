# design-tokens Specification

## Purpose
DTCG token sources, the token build, and the CSS/DTCG value-sync gate for `@vanduo-oss/vd3`.

## Requirements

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

### Requirement: token-build-generator

`scripts/build-tokens.mjs` MUST generate all token-derived artifacts using
only `node:` built-ins (zero npm dependencies), and its output MUST be
deterministic — running the generator twice SHALL produce byte-identical
files. Its artifact set is: `css/core/generated/colors-fib-base.css`,
`css/core/generated/colors-palette.css`, `dist/tokens.json`, and
`src/theme/generated/tokens.data.ts` (it SHALL NOT emit `dist/tokens.js` or
`dist/tokens.d.ts` — the typed data ships inlined in the lib bundle).

#### Scenario: deterministic emit

- **GIVEN** a checkout where `node scripts/build-tokens.mjs` has run once
- **WHEN** the generator runs again
- **THEN** `dist/tokens.json`, `src/theme/generated/tokens.data.ts`,
  `css/core/generated/colors-fib-base.css`, and
  `css/core/generated/colors-palette.css` are byte-identical to the first run

#### Scenario: clean checkout bootstrap

- **GIVEN** a clean checkout with no `dist/`, no `css/core/generated/`, and
  no `src/theme/generated/`
- **WHEN** `node scripts/build-tokens.mjs` runs
- **THEN** it exits 0 and all four artifacts exist and are non-empty

#### Scenario: legacy dist token module is gone

- **GIVEN** a completed full `pnpm build`
- **WHEN** `dist/` is listed
- **THEN** neither `tokens.js` nor `tokens.d.ts` exists (only `tokens.json`
  remains as a data artifact)

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

It
SHALL create missing output directories (`dist/`, `css/core/generated/`,
`src/theme/generated/`) itself so it can run first on a clean checkout.

### Requirement: tokens-json-artifact

The generator MUST emit `dist/tokens.json` matching the old
`core/dist/tokens.json` shape: a top-level `$description`, a `cssVariables`
map of every emitted custom property to its fully-resolved literal value,
and a `customizer` block mirroring `tokens/customizer/options.json`. This
file backs the package's `./tokens.json` export.

#### Scenario: resolved flat token map

- **GIVEN** a completed token build
- **WHEN** `dist/tokens.json` is parsed
- **THEN** `cssVariables` contains no unresolved `{ref}` values and
  `customizer` carries the palettes, primary/neutral swatches, radius, fonts,
  themeModes, and defaults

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

### Requirement: token-value-sync-gate

The test suite MUST include a value-sync gate that guards the two independent
copies of the `--vd-*` custom properties against drift: the hand-authored
`css/core/tokens.css` (the values that ship in `dist/vd3.min.css`) and the
DTCG-derived token data in `src/theme/generated/tokens.data.ts` (byte-identical
to `dist/tokens.json`'s `cssVariables`).

#### Scenario: overlapping tokens agree

- **GIVEN** the shipped `css/core/tokens.css` (with the generated color
  partials) and the DTCG token data in `src/theme/generated/tokens.data.ts`
- **WHEN** the sync gate resolves every `--vd-*` in `tokens.css` to a literal
  and compares each property that exists in both sources
- **THEN** every overlapping property's resolved CSS literal equals the DTCG
  literal (whitespace/case normalized), and the gate fails listing any mismatch

#### Scenario: CSS-only tokens are allow-listed, not ignored

- **GIVEN** the `--vd-*` properties present in `css/core/tokens.css` but with no
  source in `tokens/*.json` (e.g. `--vd-glass-*`, `--vd-transition-*`,
  `--vd-z-*`, `--vd-font-family-*`, the derived `-rgb` / `-alpha-*` color
  helpers, and the extra semantic aliases/states)
- **WHEN** the gate checks each against the documented CSS-only allowlist
- **THEN** every such property matches an allowlist entry, and a new CSS-only
  `--vd-*` that matches none of them fails the gate

#### Scenario: gate cannot pass vacuously

- **GIVEN** the sync gate's parse of both sources
- **WHEN** it counts the `--vd-*` surface it extracted
- **THEN** it asserts a meaningful overlap exists and that every overlapping
  token resolved to a literal (no dangling `var()`), so a broken parse or a
  missing generated partial fails the gate instead of passing silently

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The gate SHALL be dependency-free
(regex parsing only), run as part of `pnpm test`, and:
- Parse every `--vd-<name>: <value>;` declaration from the `:root` default layer
of the shipped CSS — `css/core/tokens.css` plus the generated
`colors-fib-base.css` and `colors-palette.css` partials — and resolve each
`var(--vd-x)` chain down to a literal using that combined map.
- For every `--vd-*` present in BOTH the resolved CSS map and the DTCG token
data, assert the two literals are equal after whitespace/case normalization.
- Treat a `--vd-*` present in `css/core/tokens.css` but ABSENT from the DTCG
token data as intentionally CSS-only and exempt it from the value comparison,
BUT require it to match a small, documented CSS-only allowlist so a new,
unexplained CSS-only property still fails the gate.
The gate SHALL NOT require completeness in either direction (it does not demand
every DTCG token appear in the CSS, nor every CSS token have a DTCG source); it
asserts agreement on the intersection plus the CSS-only allowlist tripwire. It
MUST change no token value, no `--vd-*` custom property, and no `VD3_VERSION`.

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
