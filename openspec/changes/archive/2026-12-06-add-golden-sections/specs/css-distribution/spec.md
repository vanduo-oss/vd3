## ADDED Requirements

### Requirement: golden-section-css

Layer 4 MUST import `components/golden-section.css`, defining `.vd-golden-section*` (`row`, `tile`, `card`, `backdrop`, `grid`, `panel`, `copy`, `header`, `eyebrow`, `tag`, `title`, `lead`, `body`, `list`, `actions`, `aside`, `spec-block`, `spec-header`, `divider`) and `.vd-golden-bento` (`13x8` Fibonacci tiling) using `--vd-*` tokens.

#### Scenario: golden section and bento selectors ship in built CSS

- **GIVEN** a completed `pnpm build`
- **WHEN** `dist/vd3.min.css` is inspected
- **THEN** `.vd-golden-section`, `.vd-golden-section-row`, `.vd-golden-section-tile`, `.vd-golden-section-card`, `.vd-golden-section-panel`, and `.vd-golden-bento` are present and pass `check:motion` and `check:classes`
