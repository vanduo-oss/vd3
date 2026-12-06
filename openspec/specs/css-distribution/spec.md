# css-distribution Specification

## Purpose
Authored CSS tree, lightningcss bundles, and class-level distribution contract for `@vanduo-oss/vd3`.

## Requirements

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

### Requirement: glass-noise-fragment-integrity

The `.vd-glass::after` frosted-glass noise texture in `css/effects/glass.css`
is an inline `data:image/svg+xml` URI whose SVG references its own inline
`<filter id="n">` (a `feTurbulence` fractalNoise) to grain a `<rect>`. The
authored partial MUST be structured so that after `scripts/build-css.mjs` runs
lightningcss, the emitted `dist/vd3.css` and `dist/vd3.min.css` keep a
syntactically valid data-URI whose internal filter reference still resolves to
that inline filter.

#### Scenario: built bundle keeps a valid internal filter reference

- **GIVEN** a completed `pnpm build`
- **WHEN** the `.vd-glass::after` noise data-URI is read from `dist/vd3.css`
  and `dist/vd3.min.css`
- **THEN** neither contains `effects/%23n` (or `effects/#n`) nor a
  nested-quote-broken `filter='url('…')'`, and the URI's `<rect>` filter
  reference resolves to the inline `<filter id="n">` (an in-document
  `#n` / `%23n` fragment)

#### Scenario: rendered texture is preserved

- **GIVEN** the carried `css/effects/glass.css` and the donor
  `framework/css/effects/glass.css`
- **WHEN** the two `.vd-glass::after` noise textures are compared
- **THEN** the `feTurbulence` fractalNoise parameters, SVG dimensions, and
  the `--vd-glass-noise-opacity` mapping are equivalent — only the encoding
  that survives lightningcss rebasing differs

#### Scenario: rebase artifact does not regress

- **GIVEN** the emitted `dist/vd3.min.css`
- **WHEN** it is searched for a lightningcss-rebased glass-noise fragment
  (an `<dir>/#n` / `<dir>/%23n` reference inside the data-URI)
- **THEN** no such artifact is present

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Specifically, the built glass-noise data-URI MUST NOT
contain a path-rebased fragment (`effects/%23n`, `effects/#n`, or any
`<dir>/#n` form) and MUST NOT contain nested-quote corruption of the SVG
attribute value; its internal reference MUST remain an in-document fragment
(`url(#n)` / `url(%23n)`) pointing at the URI's own `<filter id="n">`, so the
fractalNoise texture actually renders. The `feTurbulence` parameters, SVG
dimensions, and `--vd-glass-noise-opacity` mapping MUST be preserved so the
texture is visually equivalent to the donor's intended output. This corrects
a carried bug from the framework's own bundle, where lightningcss rebased the
internal reference to `filter='url('effects/%23n')'` and silently dropped the
filter.

### Requirement: swatch-fan-classes

`css/components/theme-customizer.css` MUST carry the swatches-variant fan
alongside the existing panel rules: `.vd-theme-customizer-fan` (fixed-position
hinge root and `is-open` state) and `.tc-fan-item` blades with `.tc-fan-label`
and `.tc-fan-swatch` children. `VdThemeCustomizer` MUST apply a `fan-up`,
`fan-down`, `fan-left`, or `fan-right` marker class for the component-computed
fan axis; those markers do not require dedicated CSS selectors.

#### Scenario: fan classes survive the bundle

- **GIVEN** the built `dist/vd3.min.css`
- **WHEN** it is searched
- **THEN** `.vd-theme-customizer-fan`, `.tc-fan-item`, `.tc-fan-label`, and
  `.tc-fan-swatch` are all present

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Blades MUST hinge at their own left-center (`transform-origin`) and MUST take
their pose from the component-supplied `--fan-transform-open` /
`--fan-transform-closed` custom properties, with `--i` staggering the
transition so the fan unfolds outward and folds inward. `.tc-fan-swatch` MUST
paint from `--vd-swatch-color`, matching the panel's swatch contract.
Tunables MUST be exposed as `--vd-customizer-fan-*` custom properties on
`:root` so consumers can retheme the fan without overriding selectors.
The block MUST include a `prefers-reduced-motion: reduce` branch that drops the
unfold transition, and a small-viewport branch that shrinks blade metrics.

### Requirement: dock-accent-tint-class

`css/components/dock.css` MUST carry `.vd-dock-tint-accent`, which — when
combined with a `.vd-dock-tint-{hue}` class on a dark dock — replaces the
tinted surface with constant ink and clears the tint background image, while
leaving `--vd-dock-tint` set by the hue class.

The accent rule MUST out-specify the surface rule
(`.vd-dock.vd-dock-dark[class*="vd-dock-tint-"]`) on selector weight alone —
no `!important` and no reliance on source order.

#### Scenario: accent beats surface without important

- **GIVEN** `css/components/dock.css`
- **WHEN** the accent rule is inspected
- **THEN** it matches `.vd-dock.vd-dock-dark.vd-dock-tint-accent[class*="vd-dock-tint-"]`
  and contains no `!important`

### Requirement: dock-tooltip-variant-class

`css/components/tooltips.css` MUST carry `.vd-tooltip-dock` beside the existing
`light` / `dark` / `glass` variants: a frosted chrome tooltip for icon-only dock
controls, with all four arrow rules
(`.vd-tooltip-{top|bottom|left|right}::before` and the matching
`[data-placement]` forms) and a light-scheme treatment that keeps the tip
readable against light page content behind an ink dock.

#### Scenario: dock tooltip variant is bundled

- **GIVEN** the built `dist/vd3.min.css`
- **WHEN** it is searched
- **THEN** `.vd-tooltip-dock` is present with arrow rules for all four
  placements

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The light treatment MUST
cover both the explicit `[data-theme="light"]` opt-in and the
`prefers-color-scheme: light` default.

### Requirement: seemore-glass-fibonacci-steps

Layer 5 `effects/glass.css` MUST define Fibonacci strength-step modifiers
`.vd-glass-1`, `.vd-glass-2`, `.vd-glass-3`, `.vd-glass-5`, `.vd-glass-8`,
`.vd-glass-13`, `.vd-glass-21`, `.vd-glass-34`, `.vd-glass-55`, and
`.vd-glass-89`. Each step MUST set a coherent bundle of
`--vd-glass-blur`, `--vd-glass-bg-opacity` (tint), `--vd-glass-border-alpha`
(edge), and related saturate / noise / shadow tokens so blur, tint, and edge
scale together. Base `.vd-glass` / `.vd-glass-md` MUST resolve to step 5.

#### Scenario: fib step classes ship in the bundle

- **GIVEN** a completed CSS build
- **WHEN** `dist/vd3.css` is searched for `.vd-glass-1` through `.vd-glass-89`
- **THEN** each Fibonacci step selector is present

#### Scenario: base glass is step 5

- **GIVEN** `.vd-glass` / `.vd-glass-md` without a size override
- **WHEN** computed `--vd-glass-blur` defaults are read from tokens / glass.css
- **THEN** the default blur is `8px` (Fibonacci step 5)

#### Scenario: legacy aliases map to fib steps

- **GIVEN** `.vd-glass-sm`, `.vd-glass-lg`, `.vd-glass-xl`
- **WHEN** their custom properties are compared to steps 3 / 8 / 13
- **THEN** each alias matches its corresponding fib step bundle

#### Scenario: scroll glass does not transition backdrop-filter

- **GIVEN** `[data-glass-scroll]` rules in `effects/glass.css`
- **WHEN** the `transition` declaration is inspected
- **THEN** it does not list `backdrop-filter` or `-webkit-backdrop-filter`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Legacy `.vd-glass-sm`, `.vd-glass-lg`, and `.vd-glass-xl` MUST remain as
aliases for steps 3, 8, and 13 respectively.
Blur for steps 1–21 MUST follow the Seemore table (step 1 → 2px … step 21 →
20px GPU soft-cap). Steps 34 / 55 / 89 MAY raise blur modestly (≤26px) while
escalating tint, border, saturate, grain, and shadow more aggressively; step
89 is the marketing extreme (~100 ceiling; fib 144 omitted). Navbar scrolled
frost SHOULD remain at the step-21 soft-cap. Scroll-activated glass
(`[data-glass-scroll]`) MUST NOT transition `backdrop-filter`; inactive state
may disable blur immediately while animating background, border, shadow, and
overlay opacity only. `prefers-reduced-transparency: reduce` MUST disable
backdrop blur and raise opacity to a near-opaque solid using `--vd-bg-primary`
(or equivalent) for all fib steps and aliases. An optional
`.vd-glass-adaptive` modifier MAY tint from theme primary / light-dark
neutrals without changing the fib step.

### Requirement: decorative-surfaces-effect-css

Layer 5 MUST import `effects/surfaces.css` after glass. The file MUST define `.vd-surface`, the six original variants, and the eight Fibonacci variants. Intensity steps 2, 3, 5, 8, and 13 MUST set φ-power opacity and contrast, not blur. New primary mixes MUST use `oklab` and MUST NOT use `oklch`.

#### Scenario: Layer 5 import

- **GIVEN** `css/vd3.css`
- **WHEN** Layer 5 Effects imports are listed
- **THEN** `effects/surfaces.css` is included after `effects/glass.css`

#### Scenario: surface variants present

- **GIVEN** the built `vd3.css`
- **WHEN** searched for surface variant selectors
- **THEN** mesh, stripe, noise, aurora, dots, grid, phi-radial, golden-wave, fib-lattice, golden-prism, phyllotaxis, spiral, vortex, and caustic classes are defined

#### Scenario: phi intensity steps

- **GIVEN** `css/effects/surfaces.css`
- **WHEN** the intensity modifiers are read
- **THEN** step 2 is `0.382` / `0.618`, step 3 is `0.618` / `0.786`, step 5 is `1` / `1`, step 8 is `1.272` / `1.272`, and step 13 is `1.618` / `1.382`

#### Scenario: reduced transparency covers the new variants

- **GIVEN** `@media (prefers-reduced-transparency: reduce)` in `surfaces.css`
- **WHEN** the selector list is read
- **THEN** all eight new surface variants set intensity `0.55` and contrast `0.7`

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

### Requirement: filled-surfaces-use-on-fill-ink

Authored CSS for filled primary and status surfaces MUST set `color`.

#### Scenario: filled primary button consumes the token

- **GIVEN** `css/components/buttons.css`
- **WHEN** `.vd-btn-primary` is inspected
- **THEN** its `color` is `var(--vd-text-on-primary)` and its hover `color`
  is `var(--vd-text-on-primary-hover)`

#### Scenario: warning and success share status ink

- **GIVEN** filled warning and success button, chip, and badge rules
- **WHEN** their `color` declarations are inspected
- **THEN** each uses `var(--vd-text-on-status)`

#### Scenario: dark-surface negatives stay white

- **GIVEN** `.vd-badge-dark`, `.vd-table-dark`, and tooltip text tokens
- **WHEN** their foregrounds are inspected
- **THEN** they still use `--vd-color-white` or the tooltip light-on-dark
  token

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Authored CSS for filled primary and status surfaces MUST set `color` (and
spinner `border-color` where a spinner is painted) to
`--vd-text-on-primary`, `--vd-text-on-primary-hover`, or
`--vd-text-on-status` — not a hardcoded `--vd-color-white` / `#fff` —
including buttons (filled, outline hover, loading), chips, badges, solid
alerts, solid toasts, active pill tabs, pagination, FAB, avatars, stepper
circles, labeled progress, selected date/time items, active suggest items,
waypoint pills, Spotlight primary actions, table status rows, checked
checkbox glyphs, large timeline markers, and footer-social hover.
Hover fills MUST remain the existing solid primary / `*-dark` language.
Light `.vd-btn-ink:hover` MUST stay white on `--vd-color-black`. Intentional
white-on-dark treatments (`.vd-badge-dark`, `.vd-table-dark`, tooltips,
`.vd-spinner-light`, image-box close/caption) MUST keep light ink.

### Requirement: golden-angle-surface-tokens

The root helper stylesheet MUST define `--vd-golden-angle: 137.508deg`, `--vd-golden-angle-conj: 222.492deg`, `--vd-surface-focal-x` and `--vd-surface-focal-y-alt` from `--vd-phi-percent-major`, and `--vd-surface-focal-y` and `--vd-surface-focal-x-alt` from `--vd-phi-percent-minor`.

#### Scenario: focal tokens ship in the built CSS

- **GIVEN** the built `vd3.css`
- **WHEN** it is searched
- **THEN** `--vd-golden-angle` is `137.508deg` and `--vd-surface-focal-x` references `--vd-phi-percent-major`

### Requirement: seemore-glass-phi-upgrades

Glass highlight, caustic, and obsidian modifiers MUST follow the golden-angle light vector. Obsidian MUST stay opt-in. Caustic and obsidian MUST join the reduced-transparency solid fallback.

#### Scenario: sheen uses the golden angle

- **GIVEN** `css/effects/glass.css`
- **WHEN** the `::before` highlight is read
- **THEN** it uses `--vd-golden-angle` and does not use `linear-gradient(to bottom, …)`

#### Scenario: caustic and obsidian are solid under reduced transparency

- **GIVEN** the reduced-transparency rule in `glass.css`
- **WHEN** its selector list is read
- **THEN** `.vd-glass-caustic` and `.vd-glass-obsidian` are included

### Requirement: studio-customizer-classes

`css/components/theme-customizer.css` MUST define `.vd-theme-customizer-studio`, `.vd-tc-studio-surface`, `.vd-tc-studio-wheel`, `.vd-tc-studio-card`, and `.vd-tc-studio-slider` using Fibonacci `--vd-duration-*` tokens and reduced-motion guards.

#### Scenario: studio classes ship in built CSS and pass motion token check

- **GIVEN** a completed `pnpm build`
- **WHEN** `dist/vd3.min.css` and `scripts/check-motion-tokens.mjs` are inspected
- **THEN** `.vd-theme-customizer-studio`, `.vd-tc-studio-surface`, `.vd-tc-studio-wheel`, `.vd-tc-studio-card`, and `.vd-tc-studio-slider` are present and zero untokenized transition durations exist

#### Scenario: reduced motion suppresses rotational unfold transitions

- **GIVEN** `@media (prefers-reduced-motion: reduce)`, `[data-motion="reduce"]`, or `[data-motion="off"]`
- **WHEN** `.vd-theme-customizer-studio` rules are inspected
- **THEN** rotational morph styling and continuous demo animations are suppressed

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
- **THEN** legacy attribution files, `icons/`, `dist/icons/`, and legacy core-only CSS bundles are absent and `dist/vd3.min.css` and `dist/tokens.json` contain zero external palette prefixes

### Requirement: golden-section-css

Layer 4 MUST import `components/golden-section.css`, defining `.vd-golden-section*` (`row`, `tile`, `card`, `backdrop`, `grid`, `panel`, `copy`, `header`, `eyebrow`, `tag`, `title`, `lead`, `body`, `list`, `actions`, `aside`, `spec-block`, `spec-header`, `divider`) and `.vd-golden-bento` (`13x8` Fibonacci tiling) using `--vd-*` tokens.

#### Scenario: golden section and bento selectors ship in built CSS

- **GIVEN** a completed `pnpm build`
- **WHEN** `dist/vd3.min.css` is inspected
- **THEN** `.vd-golden-section`, `.vd-golden-section-row`, `.vd-golden-section-tile`, `.vd-golden-section-card`, `.vd-golden-section-panel`, and `.vd-golden-bento` are present and pass `check:motion` and `check:classes`
