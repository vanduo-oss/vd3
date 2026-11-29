# css-distribution

## MODIFIED Requirements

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

## ADDED Requirements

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
