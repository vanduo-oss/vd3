# composables

## ADDED Requirements

### Requirement: use-surface-focal-drift

The package root MUST export `useSurface`. It MUST observe `[data-surface-drift]` and `[data-surface-parallax]` under the root ref, and it MUST NOT touch browser APIs at import time.

#### Scenario: reduced motion skips enhancement

- **GIVEN** `prefers-reduced-motion: reduce`
- **WHEN** a component calls `useSurface` on a root that contains `[data-surface-drift]`
- **THEN** no intersection observer is created and focal custom properties are not written

#### Scenario: visible drift updates focal tokens

- **GIVEN** a mounted `useSurface` root and a visible `[data-surface-drift]` element
- **WHEN** an animation frame runs
- **THEN** `--vd-surface-focal-x` and `--vd-surface-focal-y` match `61.8 + sin(t) * amplitude` and `38.2 + cos(t / φ) * amplitude`
- **AND** the alt properties are `100` minus those values

#### Scenario: parallax offset clears on leave

- **GIVEN** a visible `[data-surface-parallax]` element without drift
- **WHEN** the pointer is at the right edge and then leaves
- **THEN** focal x is `65.80%` at the edge and `61.80%` after leave

#### Scenario: unmount tears down

- **GIVEN** a mounted `useSurface` that started an observer and a frame
- **WHEN** the component unmounts
- **THEN** the observer is disconnected and the animation frame is cancelled
