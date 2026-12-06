# css-distribution

## ADDED Requirements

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
