# components

## ADDED Requirements

### Requirement: vd-color-rosette

vd3 SHALL provide `VdColorRosette`, a controlled color radiogroup that does not read or write theme state. It SHALL accept `options` (`value`, `label`, `color`), `modelValue`, `shape` (`"blade"` default or `"dot"`), `legend`, and `ariaLabel`. Choosing an option SHALL emit `update:modelValue`. Pointer enter on an option SHALL emit `hover`. Leaving the wheel SHALL emit `leave`.

#### Scenario: Blade shape renders the flared paddle

- **GIVEN** `VdColorRosette` mounted with `shape="blade"` and two or more options
- **WHEN** the wheel is rendered
- **THEN** the root SHALL be `role="radiogroup"` with class `vd-color-rosette`
- **AND** each option SHALL be a `role="radio"` button containing an SVG path of the flared paddle
- **AND** each option SHALL paint its `color` as a solid circle through `--vd-swatch-color`
- **AND** options on the left hemisphere SHALL carry `is-left` so their labels stay upright

#### Scenario: Dot shape renders a ring of solid circles

- **GIVEN** `VdColorRosette` mounted with `shape="dot"`
- **WHEN** the wheel is rendered
- **THEN** the root SHALL also carry `is-dot`
- **AND** each option SHALL be a solid circular swatch without the paddle SVG

#### Scenario: Selection and keyboard

- **GIVEN** a rosette whose `modelValue` matches one option
- **WHEN** that option is inspected
- **THEN** it SHALL be `aria-checked="true"` and tabbable
- **AND** the other options SHALL be `tabindex="-1"`
- **AND WHEN** ArrowRight, ArrowDown, ArrowLeft, ArrowUp, Home, or End is pressed on the radiogroup
- **THEN** `update:modelValue` SHALL emit the newly checked value
- **AND** focus SHALL move to that option

#### Scenario: Hover is reported and does not commit

- **GIVEN** a mounted rosette
- **WHEN** the pointer enters an option
- **THEN** `hover` SHALL emit that option's value
- **AND** `update:modelValue` SHALL NOT emit until the option is activated
- **AND WHEN** the pointer leaves the wheel
- **THEN** `leave` SHALL emit

#### Scenario: Reduced motion drops the hover scale

- **GIVEN** `prefers-reduced-motion: reduce` without `data-motion="full"`, or `data-motion="reduce"`, or `data-motion="off"`
- **WHEN** a blade or dot is hovered
- **THEN** the hover magnification SHALL NOT apply
- **AND** the item transitions SHALL be suppressed
