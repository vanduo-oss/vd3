## ADDED Requirements

### Requirement: vd-golden-section-component

The package root MUST export `VdGoldenSection` (with `GoldenSectionVariant`, `GoldenSectionOrientation`, `GoldenSectionAspect`, `GoldenSurfaceName`) supporting `variant` (`"row"` | `"tile"`, default `"row"`), `reversed`, `orientation` (`"landscape"` | `"portrait"`), `aspect` (`"golden"` | `"square"`), `surface`, `surfaceStep` (`3 | 5 | 8`), `glassStep` (`3 | 5 | 8`), `parallax`, `eyebrow`, `title`, `tag`, `as`, and slots `eyebrow`, `title`, `lead`, `default`, `actions`, and `aside`.

#### Scenario: row variant renders 1:1.618 split and wires aria-labelledby

- **GIVEN** `VdGoldenSection` mounted with `title="Spine"` and an `aside` slot
- **WHEN** rendered in default and `reversed` modes
- **THEN** the root `<section>` carries `aria-labelledby` pointing to the title id, `.vd-golden-section-row` is applied, and `reversed` adds `.is-reversed`

#### Scenario: tile variant supports golden landscape, portrait, and square

- **GIVEN** `VdGoldenSection` mounted with `variant="tile"`
- **WHEN** `orientation="portrait"` or `aspect="square"` is set
- **THEN** `.vd-golden-section-tile` applies `.is-portrait` or `.is-square` respectively without breaking SSR

#### Scenario: parallax disables cleanly when surface is none or parallax is false

- **GIVEN** `VdGoldenSection` with `surface="none"` or `:parallax="false"`
- **WHEN** rendered
- **THEN** `.vd-parallax` and `.vd-surface` backdrop classes are omitted when appropriate without runtime errors

### Requirement: vd-golden-bento-component

The package root MUST export `VdGoldenBento` (with `GoldenBentoDirection`) rendering a `.vd-golden-bento` Fibonacci-square spiral container supporting `direction` (`"cw"` | `"ccw"`, default `"cw"`), `as`, `label`, and `data-count` derived from slotted children.

#### Scenario: bento renders clockwise and counter-clockwise spiral grid

- **GIVEN** `VdGoldenBento` wrapping three or six `VdGoldenSection` tiles
- **WHEN** mounted with default `direction="cw"` vs `direction="ccw"`
- **THEN** `.vd-golden-bento` sets `data-count` to the child count and applies `.is-ccw` only when `direction="ccw"`
