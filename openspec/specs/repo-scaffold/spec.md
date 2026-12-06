# repo-scaffold Specification

## Purpose
Package metadata, quality gates, CI, and consumer-facing docs for `@vanduo-oss/vd3`.

## Requirements

### Requirement: hardened-install-policy

The `.npmrc` MUST mirror the vue repo's hardened policy:
`ignore-scripts=true`, `minimum-release-age=1440`,
`trust-policy=no-downgrade`, `block-exotic-subdeps=true`, `save-exact=true`,
`strict-peer-dependencies=true`, `registry=https://registry.npmjs.org/`, and
`minimum-release-age-exclude[]=@vanduo-oss/*`. The `pnpm-workspace.yaml`
SHALL allow build scripts only for `esbuild`.

#### Scenario: hardened install

- **GIVEN** the committed `.npmrc` and `pnpm-lock.yaml`
- **WHEN** a contributor runs `pnpm install --frozen-lockfile`
- **THEN** lifecycle scripts are skipped except esbuild's, packages younger
  than 24h are rejected (first-party `@vanduo-oss/*` excluded), and the
  resolved tree matches the lockfile exactly

### Requirement: standalone-library-build

The build pipeline MUST produce a standalone library: `vite build` in lib
mode from `src/index.ts` emitting es (`dist/index.js`) and cjs
(`dist/index.cjs`) bundles with sourcemaps, followed by `vue-tsc -p
tsconfig.build.json` emitting `dist/index.d.ts`. The rollup externals SHALL
contain only `vue` — no `@vanduo-oss/*` package may be externalized or
depended on at runtime.

#### Scenario: build emits the dist entry points

- **GIVEN** a clean checkout with dependencies installed
- **WHEN** `pnpm build` runs
- **THEN** it exits 0 and `dist/` contains `index.js`, `index.cjs`,
  `index.d.ts`, and matching `.map` files

#### Scenario: only vue stays external

- **GIVEN** the emitted `dist/index.js`
- **WHEN** its import statements are inspected
- **THEN** `vue` is the only bare module specifier that may appear

### Requirement: quality-gates

The repo MUST ship working quality gates: flat ESLint config (vue repo
shape, including the `innerHTML` assignment guard) with ignores for `dist`,
`css/core/generated`, `src/theme/generated`, `openspec`, and `.claude`;
Prettier check over `src` and `tests` (excluding `src/theme/generated`);
Stylelint over `css/**/*.css`; `vue-tsc --noEmit` strict typecheck; and
Vitest in jsdom mode running `tests/**/*.spec.ts`.

#### Scenario: all gates green on a fresh clone

- **GIVEN** a fresh clone with dependencies installed and
  `pnpm build:tokens` run once
- **WHEN** `pnpm lint`, `pnpm format:check`, `pnpm stylelint`,
  `pnpm typecheck`, and `pnpm test` run
- **THEN** each command exits with status 0

#### Scenario: smoke spec guards the version constant

- **GIVEN** `src/index.ts` exporting `VD3_VERSION`
- **WHEN** `pnpm test` runs `tests/smoke.spec.ts`
- **THEN** the spec asserts `VD3_VERSION` equals the `version` field of
  `package.json` and passes

#### Scenario: generated theme data is ignored by lint and git

- **GIVEN** a generated `src/theme/generated/tokens.data.ts`
- **WHEN** `git status`, `pnpm lint`, and `pnpm format:check` run
- **THEN** the file is untracked-invisible (gitignored) and neither lint
  gate inspects it

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Every gate SHALL pass on
a fresh clone after the token bootstrap (`pnpm build:tokens`), which
generates the `src/theme/generated/tokens.data.ts` module the source tree
imports.

### Requirement: continuous-integration

`.github/workflows/ci.yml` MUST use SHA-pinned actions, `permissions: contents: read`, pnpm 10.28.2, and Node 26, running install (`--frozen-lockfile`), `pnpm audit --audit-level=moderate`, `build:tokens`, `lint`, `format:check`, `stylelint`, `typecheck`, `test:coverage`, `build`, `test:size`, `test:skills`, `test:specs`, and `check:classes`.

#### Scenario: CI runs every gate

- **GIVEN** a push or pull request touching non-markdown files on main
- **WHEN** the ci workflow executes
- **THEN** it installs with the frozen lockfile, runs `pnpm audit --audit-level=moderate`, then build:tokens, lint, format:check, stylelint, typecheck, test:coverage, build, test:size, test:skills, test:specs, and check:classes, each required to pass

#### Scenario: class coverage gates CI after build

- **GIVEN** the ci workflow's step order
- **WHEN** the build step completes
- **THEN** `pnpm run check:classes` runs against the freshly built `dist/vd3.min.css` and fails the workflow on any `vd-*` drift

#### Scenario: dependency audit gates CI

- **GIVEN** the ci workflow after `pnpm install --frozen-lockfile`
- **WHEN** `pnpm audit --audit-level=moderate` runs
- **THEN** any unresolved moderate+ advisory fails the workflow

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The repo MUST include `.github/workflows/ci.yml` with SHA-pinned actions, `permissions: contents: read`, markdown paths-ignore, pnpm 10.28.2 and node 26, running all quality gates including `test:skills`, `test:specs`, and `check:classes`.

### Requirement: release-ready-documentation

`README.md` MUST accurately document `@vanduo-oss/vd3` installation (`pnpm add @vanduo-oss/vd3`), CSS import (`@vanduo-oss/vd3/css`), plugin setup (`app.use(VanduoVue)`), exported component/composable counts matching `src/index.ts`, built-in Fibonacci palette + pluggable palette/icon-pack APIs, SSR shared-state behavior, zero third-party licenses, and subpath exports (`.`, `./highlight`, `./css`, `./tokens.json`).

#### Scenario: install and usage are accurate and complete

- **GIVEN** the release-ready `README.md`
- **WHEN** a developer reads the install/usage sections
- **THEN** they find `pnpm add @vanduo-oss/vd3`, `import "@vanduo-oss/vd3/css"`, and `app.use(VanduoVue)`, and each import specifier resolves against `package.json`

#### Scenario: documented inventory matches the exports

- **GIVEN** the README component/composable overview and `src/index.ts`
- **WHEN** the documented names and counts are compared against the exports
- **THEN** all documented components and composables are real exports and match `src/index.ts`

#### Scenario: theming, SSR, and security posture are stated

- **GIVEN** the release-ready `README.md`
- **WHEN** its theming, SSR, and security sections are read
- **THEN** the `data-*` / `--vd-*` / `vanduo-*` contract, SSR client-guarding and shared-state caveats, `vue >=3.3` sole peer, hardened `.npmrc`, and MIT zero-third-party license posture are documented

#### Scenario: status line is not stale

- **GIVEN** the README status/intro text
- **WHEN** it is checked against the current release
- **THEN** it accurately reflects the current release without stale pre-release contradictions

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Every documented name, count, import specifier, and export subpath MUST match what the package actually exports; no unexported or non-existent API may be documented as available.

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

The `vd3` `package.json` MUST declare `@vanduo-oss/vd3` (`version` synced with `VD3_VERSION` in `src/index.ts`), MIT-licensed, `type: "module"`, `publishConfig.access: "public"`, `vue >=3.3.0` as sole peer dependency, `"skills"` in `files`, exports map `.`, `./highlight`, `./css`, `./tokens.json`, `./package.json`, and scripts `build`, `typecheck`, `lint`, `format`, `stylelint`, `test`, `skills:generate`, `test:skills`, `test:size`, `test:specs`, `prepack`, `release`.

#### Scenario: documented scripts and exports match

- **GIVEN** `package.json` and `src/index.ts`
- **WHEN** `tests/smoke.spec.ts` runs
- **THEN** `VD3_VERSION` equals `package.json`'s `version`, `vue` is the sole peer dependency, `"skills"` is published in `files`, and exports map exposes `.`, `./highlight`, `./css`, `./tokens.json`, and `./package.json`

### Requirement: clean-release-publish

`package.json` MUST set `publishConfig.access: "public"`, `release` MUST run `pnpm run build && pnpm publish --provenance`, `CHANGELOG.md` MUST carry dated release entries for published versions, and the built tarball MUST ship zero third-party font or attribution files.

#### Scenario: release ships clean built dist

- **GIVEN** `package.json`, `CHANGELOG.md`, and `dist/`
- **WHEN** release readiness is inspected
- **THEN** `CHANGELOG.md` starts with dated release notes and `dist/` contains zero vendored icon fonts or third-party license files

### Requirement: granular-skills-directory

The package MUST ship `skills/components/*.md` (one per exported `Vd*` component), `skills/composables/*.md` (one per `composables/use*.ts` module), and `skills/recipes/*.md`, each carrying YAML frontmatter (`name`, `export`, `docs`), a deterministic generated API block (`<!-- api:begin --> ... <!-- api:end -->`) built by `scripts/generate-skills.mjs`, and non-empty `## Usage & gotchas` and `## Minimal example` sections.

#### Scenario: every export has a fresh skill file

- **GIVEN** a completed `pnpm run build`
- **WHEN** `node scripts/generate-skills.mjs --check` and `pnpm run test:skills` run
- **THEN** every component and composable export has an up-to-date skill file with zero orphan files and zero missing usage sections
