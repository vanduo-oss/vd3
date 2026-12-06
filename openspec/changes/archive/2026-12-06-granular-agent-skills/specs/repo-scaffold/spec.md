## MODIFIED Requirements

### Requirement: agent-skill-reference

`SKILL.md` MUST ship as a lean Agent-Skills index (YAML frontmatter `name` and single-line `description` starting with `Use when`), linking every `Vd*` component and `use*` composable module to its granular `skills/` guide and live `.md` docs, and staying synchronized with `src/index.ts`, `recipes/`, and `test:skills` (`scripts/check-skills.mjs`).

#### Scenario: frontmatter is valid Agent-Skills format

- **GIVEN** the release-ready `SKILL.md`
- **WHEN** its leading YAML frontmatter is parsed
- **THEN** it has a `name` key and a single-line `description` key starting with `Use when`

#### Scenario: body carries an actionable install + inventory

- **GIVEN** the `SKILL.md` body
- **WHEN** an agent reads it
- **THEN** it finds install, `@vanduo-oss/vd3/css`, `app.use(VanduoVue)`, component/composable index tables linking to `skills/` and docs `.md`, theming contract, SSR note, and zero legacy runtime globals

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Every `Vd*` component, every composable module, and every recipe linked from `SKILL.md` MUST pass `pnpm run test:skills`.

### Requirement: v2-package-metadata

The vd3 `package.json` MUST declare `@vanduo-oss/vd3` (`version` synced with `VD3_VERSION` in `src/index.ts`), MIT-licensed, `type: "module"`, `publishConfig.access: "public"`, `vue >=3.3.0` as the sole peer dependency, `"skills"` in `files`, exports map `"."`, `"./highlight"`, `"./css"`, `"./tokens.json"`, and `"./package.json"`, and scripts `build`, `typecheck`, `lint`, `format`, `format:check`, `stylelint`, `test`, `skills:generate`, `test:skills`, `test:size`, `test:specs`, `prepack`, and `release`.

#### Scenario: documented scripts and exports match

- **GIVEN** `package.json` and `src/index.ts`
- **WHEN** `tests/smoke.spec.ts` runs
- **THEN** `VD3_VERSION` equals `package.json`'s `version`, `vue` is the sole peer dependency, `"skills"` is published in `files`, and exports map exposes `.`, `./highlight`, `./css`, `./tokens.json`, and `./package.json`

## ADDED Requirements

### Requirement: granular-skills-directory

The package MUST ship `skills/components/*.md` (one per exported `Vd*` component), `skills/composables/*.md` (one per `composables/use*.ts` module), and `skills/recipes/*.md`, each carrying YAML frontmatter (`name`, `export`, `docs`), a deterministic generated API block (`<!-- api:begin --> ... <!-- api:end -->`) built by `scripts/generate-skills.mjs`, and non-empty `## Usage & gotchas` and `## Minimal example` sections.

#### Scenario: every export has a fresh skill file

- **GIVEN** a completed `pnpm run build`
- **WHEN** `node scripts/generate-skills.mjs --check` and `pnpm run test:skills` run
- **THEN** every component and composable export has an up-to-date skill file with zero orphan files and zero missing usage sections
