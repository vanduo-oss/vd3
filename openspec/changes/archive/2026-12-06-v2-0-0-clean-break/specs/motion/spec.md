## ADDED Requirements

### Requirement: Stepper directional reveal motion

`VdStepper` with `animated` enabled MUST manage item reveal via a reactive `is-revealed` class driven by `IntersectionObserver` (with synchronous fallback when `IntersectionObserver` is unavailable or `prefers-reduced-motion` is active) so items never remain hidden at `opacity: 0`. Directional step rails MUST animate via GPU-composited `scaleX`/`scaleY` transforms using `--vd-duration-*` tokens.

#### Scenario: Animated stepper reveals on mount and stays visible across navigation

- **GIVEN** `<VdStepper animated>` mounted in a browser or jsdom without `IntersectionObserver`
- **WHEN** initial mount completes and the active step advances
- **THEN** `.vd-stepper` carries `.is-revealed` and step indicators remain visible
