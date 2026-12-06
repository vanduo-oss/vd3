## ADDED Requirements

### Requirement: Spec drift guard

The package MUST include `scripts/check-specs.mjs` exposed as `pnpm run test:specs` and executed in CI. It SHALL verify that `openspec/specs/` contains zero retired v1 terms, that every `Vd*` component and `use*` composable module exported by `dist/index.d.ts` is documented in `openspec/specs/`, and that `openspec validate --specs --strict` passes whenever the `openspec` CLI is available.

#### Scenario: Spec drift guard passes on aligned specs and built dist

- **GIVEN** a completed `pnpm build` and aligned `openspec/specs/`
- **WHEN** `pnpm run test:specs` runs
- **THEN** it exits 0 with zero missing exports or forbidden stale terms
