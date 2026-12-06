## REMOVED Requirements

### Requirement: authored-css-tree

**Reason**: Replaced in v2.0.0 with a purely first-party CSS tree (`components/icon.css`, `components/flex-deck.css`, `effects/water-field.css`, no vendored icon font imports).
**Migration**: Import `@vanduo-oss/vd3/css` and use `<VdIcon>` or `setIconPackOptions()`.

### Requirement: css-bundles

**Reason**: Removed the redundant `dist/vd3-core.*` / `./css/core` CSS bundle variant in v2.0.0 since vendored icon fonts no longer exist.
**Migration**: Use `dist/vd3.css` / `dist/vd3.min.css` via `@vanduo-oss/vd3/css`.

### Requirement: bundled-assets

**Reason**: `@vanduo-oss/vd3` 2.0.0 ships zero third-party font files, icon fonts, or attribution files; built-in icons render as inline SVGs.
**Migration**: Use `<VdIcon>` with the built-in pack or register an external icon pack via `iconPackOptions`.

### Requirement: icon-weight-policy

**Reason**: Vendored font weights and attribution files were removed in v2.0.0.
**Migration**: Host external icon packs in the consumer application and pass them to `setIconPackOptions()`.

### Requirement: liquid-gradient-effect-css

**Reason**: Replaced by the clean-room first-party `effects/water-field.css` (`Water Field`).
**Migration**: Replace `.vd-liquid-gradient*` classes and `--vd-liquid-*` tokens with `.vd-water-field*` and `--vd-water-*`.

### Requirement: tailwind-coexistence-layer

**Reason**: Updated in v2.0.0 to reflect the single `dist/vd3.css` / `dist/vd3.min.css` bundle family without `vd3-core.*`.
**Migration**: Wrap custom overrides around `@layer vd3` from `@vanduo-oss/vd3/css`.

## MODIFIED Requirements

### Requirement: build-chain-ordering

The `pnpm build` script MUST run, in order: `scripts/clean-dist.mjs`, `scripts/build-tokens.mjs`, `scripts/check-motion-tokens.mjs`, `scripts/build-css.mjs`, `vite build`, `vue-tsc -p tsconfig.build.json`, and `scripts/check-class-coverage.mjs`. `vite.config.ts` SHALL set `build.emptyOutDir: false` so the vite step preserves earlier token and CSS artifacts.

#### Scenario: full build produces every declared export target

- **GIVEN** a clean checkout with dependencies installed
- **WHEN** `pnpm build` runs
- **THEN** it exits 0 and `dist/` contains `index.js`, `index.cjs`, `index.d.ts`, `highlight.js`, `highlight.cjs`, `highlight.d.ts`, `vd3.css`, `vd3.min.css`, and `tokens.json`

#### Scenario: vite step preserves earlier artifacts

- **GIVEN** the build chain has emitted tokens and CSS into `dist/`
- **WHEN** the `vite build` step runs
- **THEN** `dist/tokens.json` and the CSS bundles still exist unchanged afterwards

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

After a full build, `dist/` MUST contain every artifact declared in the exports map: `index.js`, `index.cjs`, `index.d.ts`, `highlight.js`, `highlight.cjs`, `highlight.d.ts`, `vd3.min.css`, and `tokens.json`.

### Requirement: native-select-chevron-longhands

Every non-multi native select caret rule that sets a chevron `background-image` (base, `:focus`, `:disabled`, and `[data-theme="dark"]` variants for `select.vd-input`, bare `select`, `.select-input`, `.custom-select-input`, and `.custom-select-button`) MUST also set `background-repeat: no-repeat`, `background-position: right 0.75rem center`, and `background-size` matching the control size (default `var(--vd-select-arrow-size) 12px`).

#### Scenario: Focus re-applies caret longhands

- **GIVEN** the authored select `:focus` rule that swaps the chevron `background-image`
- **WHEN** the rule is inspected
- **THEN** it MUST also declare `background-repeat: no-repeat`, `background-position: right 0.75rem center`, and the default caret `background-size`

#### Scenario: Dark theme caret states re-apply longhands

- **GIVEN** `[data-theme="dark"]` select / custom-select-button rules (default, `:focus`, and `:disabled`) that set a chevron `background-image`
- **WHEN** each rule is inspected
- **THEN** each MUST also declare `background-repeat: no-repeat`, `background-position: right 0.75rem center`, and the default caret `background-size`

#### Scenario: Disabled caret keeps longhands

- **GIVEN** the authored select `:disabled` rule that sets a muted chevron `background-image`
- **WHEN** the rule is inspected
- **THEN** it MUST also declare `background-repeat: no-repeat`, `background-position: right 0.75rem center`, and the default caret `background-size`

#### Scenario: Built bundles keep longhands with caret images

- **GIVEN** a completed CSS build
- **WHEN** `dist/vd3.min.css` is searched for select caret state overrides that embed a chevron SVG `background-image`
- **THEN** those overrides MUST also carry `background-repeat:no-repeat` (minified form) alongside position and size so the tiling regression cannot ship

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Multi-select rules that clear the caret with `background-image: none` MUST keep no caret image and are exempt from the longhand co-declaration requirement. This MUST hold in authored `css/components/forms.css` and in `dist/vd3.min.css`.

## ADDED Requirements

### Requirement: first-party-css-tree

The authored CSS tree under `css/` SHALL contain strictly first-party CSS, with `css/vd3.css` importing `core/reset`, generated Fibonacci palette partials, typography, tokens, motion, grid, layout primitives, helpers, `components/icon.css` (inline SVG sizing, zero `@font-face` icon rules), utilities, components (including `components/flex-deck.css`), and Layer 5 effects (`parallax`, `glass`, `surfaces`, `morph`, `water-field`).

#### Scenario: authored partials lint clean

- **GIVEN** the `css/**` tree
- **WHEN** `pnpm stylelint` runs (no `--allow-empty-input`)
- **THEN** it exits 0, with `css/core/generated/**` excluded as build output

#### Scenario: no icon font imports

- **GIVEN** `css/vd3.css`
- **WHEN** its `@import` statements are inspected
- **THEN** `core/fonts.css` and third-party icon stylesheets are absent and `components/icon.css` is imported in Layer 2

### Requirement: single-css-bundle

`scripts/build-css.mjs` MUST bundle `css/vd3.css` (inlining all `@import`s in order) and emit, via lightningcss, development and production variants: `dist/vd3.css` and `dist/vd3.min.css`, each with a source map and a leading `/*! @vanduo-oss/vd3 v<version> | <mode> */` banner containing no timestamp or commit hash.

#### Scenario: build emits single CSS bundle family

- **GIVEN** a completed token build
- **WHEN** `node scripts/build-css.mjs` runs
- **THEN** `dist/` contains `vd3.css` and `vd3.min.css` with `.map` files, and legacy core-only CSS bundles do not exist

#### Scenario: bundles are layered under @layer vd3 and columns are prefixed

- **GIVEN** a completed CSS build
- **WHEN** `dist/vd3.min.css` is searched
- **THEN** it wraps rules in `@layer vd3`, matches columns via `[class*=vd-col-]`, and contains zero `fonts/` or external icon font references

### Requirement: water-field-effect-css

Layer 5 of the authored CSS tree MUST import `effects/water-field.css`. It SHALL define `.vd-water-field`, `.vd-water-field-canvas`, `.vd-water-field-active`, `.vd-water-field-fixed`, and `.vd-water-field-fill` with `--vd-water-*` customization tokens and `pointer-events: none` on the host.

#### Scenario: water-field classes ship in built CSS

- **GIVEN** a completed CSS build
- **WHEN** `dist/vd3.min.css` is searched for `.vd-water-field` selectors
- **THEN** `.vd-water-field`, `.vd-water-field-canvas`, `.vd-water-field-active`, `.vd-water-field-fixed`, and `.vd-water-field-fill` are present

### Requirement: flex-deck-css

Layer 4 of the authored CSS tree MUST import `components/flex-deck.css`. It SHALL define `.vd-flex-deck` and `.vd-flex-deck-item` (`.is-active`) with Fibonacci golden-track defaults and global `--vd-radius-scale` adherence.

#### Scenario: flex-deck classes ship in built CSS

- **GIVEN** a completed CSS build
- **WHEN** `dist/vd3.min.css` is searched for `.vd-flex-deck` selectors
- **THEN** `.vd-flex-deck` and `.vd-flex-deck-item` are present

### Requirement: dist-purity

The repository root and `dist/` MUST contain zero third-party license notices, zero bundled font files, and zero external palette tokens.

#### Scenario: purity test verifies clean package artifacts

- **GIVEN** a completed build
- **WHEN** `tests/dist-purity.spec.ts` runs
- **THEN** legacy attribution files, `icons/`, `dist/icons/`, and `dist/vd3-core.*` are absent and `dist/vd3.min.css` and `dist/tokens.json` contain zero external palette prefixes
