## ADDED Requirements

### Requirement: Granular skill coverage and API freshness

`scripts/check-skills.mjs` (`pnpm run test:skills`) MUST verify 1:1 parity between `dist/index.d.ts` exports and `skills/{components,composables}/*.md`, validate YAML frontmatter and non-empty `## Usage & gotchas` sections, and fail if any `<!-- api:begin --> ... <!-- api:end -->` block diverges from `scripts/generate-skills.mjs --check`.

#### Scenario: Skill check fails on missing file or stale API block

- **GIVEN** a built `dist/` and `skills/` directory
- **WHEN** `pnpm run test:skills` runs
- **THEN** it exits 0 only when every export has a matching skill file with fresh generated API blocks and valid links
