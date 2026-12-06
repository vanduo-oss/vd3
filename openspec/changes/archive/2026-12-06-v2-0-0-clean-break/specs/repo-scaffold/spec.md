## REMOVED Requirements

### Requirement: package-metadata

**Reason**: Updated for v2.0.0 exports map (removed `./css/core`, added `test:specs` gate).
**Migration**: Use `@vanduo-oss/vd3/css` instead of `./css/core`.

### Requirement: release-publish-configuration

**Reason**: Updated for v2.0.0 zero-font tarball output.
**Migration**: Icon font webfont fallback checks are obsolete because zero font files ship.

## MODIFIED Requirements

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

`SKILL.md` MUST ship in Agent-Skills format (YAML frontmatter `name` and single-line `description` starting with `Use when`) and stay synchronized with `src/index.ts`, recipes, and `test:skills` (`scripts/check-skills.mjs`).

#### Scenario: frontmatter is valid Agent-Skills format

- **GIVEN** the release-ready `SKILL.md`
- **WHEN** its leading YAML frontmatter is parsed
- **THEN** it has a `name` key and a single-line `description` key starting with `Use when`

#### Scenario: body carries an actionable install + inventory

- **GIVEN** the `SKILL.md` body
- **WHEN** an agent reads it
- **THEN** it finds install, `@vanduo-oss/vd3/css`, `app.use(VanduoVue)`, component/composable inventory, theming contract, SSR note, and zero legacy runtime globals

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Every `Vd*` component, every composable module, and every recipe linked from `SKILL.md` MUST pass `pnpm run test:skills`.

## ADDED Requirements

### Requirement: v2-package-metadata

The vd3 `package.json` MUST declare `@vanduo-oss/vd3` (`version` synced with `VD3_VERSION` in `src/index.ts`), MIT-licensed, `type: "module"`, `publishConfig.access: "public"`, `vue >=3.3.0` as the sole peer dependency, exports map `"."`, `"./highlight"`, `"./css"`, `"./tokens.json"`, and `"./package.json"`, and scripts `build`, `typecheck`, `lint`, `format`, `format:check`, `stylelint`, `test`, `test:skills`, `test:size`, `test:specs`, `prepack`, and `release`.

#### Scenario: documented scripts and exports match

- **GIVEN** `package.json` and `src/index.ts`
- **WHEN** `tests/smoke.spec.ts` runs
- **THEN** `VD3_VERSION` equals `package.json`'s `version`, `vue` is the sole peer dependency, and exports map exposes `.`, `./highlight`, `./css`, `./tokens.json`, and `./package.json`

### Requirement: clean-release-publish

`package.json` MUST set `publishConfig.access: "public"`, `release` MUST run `pnpm run build && pnpm publish --provenance`, `CHANGELOG.md` MUST carry dated release entries for published versions, and the built tarball MUST ship zero third-party font or attribution files.

#### Scenario: release ships clean built dist

- **GIVEN** `package.json`, `CHANGELOG.md`, and `dist/`
- **WHEN** release readiness is inspected
- **THEN** `CHANGELOG.md` starts with dated release notes and `dist/` contains zero vendored icon fonts or third-party license files
