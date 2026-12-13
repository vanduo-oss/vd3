# Contributing to vd3

> **Not accepting feature contributions.** Critical/security fixes only until 2027-01-31, then archived. See the [pinned announcement issue](https://github.com/vanduo-oss/vd3/issues/44).

## Branch and remote actions

Start a `dev-vXXX` branch from freshly fetched `origin/main`. Keep work and
commits local until the user and agent are satisfied with local QA. Push, PR,
merge, publish, and deploy require explicit authorization. Do not edit `main`.

## Setup

Requires **Node 26** (CI) and **pnpm 10**. Consumers of the compiled package
only need **Node >= 20.19**.

```sh
pnpm install && pnpm build:tokens
```

`src/theme/generated/tokens.data.ts` is gitignored build output. Lint,
typecheck, and test need that bootstrap.

## Gates

```sh
pnpm lint
pnpm format:check
pnpm stylelint
pnpm typecheck
pnpm test:coverage
pnpm build
pnpm test:skills
pnpm test:specs
pnpm test:size
```

Do not edit `css/core/generated/` or `src/theme/generated/` by hand.

## CI cost

`.github/workflows/ci.yml` is one `ubuntu-latest` job with
`timeout-minutes: 15`. GitHub Actions bills minutes used; that timeout is the
ceiling. The job runs install, audit, tokens, lint, format, stylelint,
typecheck, coverage tests, build, skill and size checks, and class coverage.
Markdown changes trigger it. Full DocSite visual and accessibility suites
remain part of local cross-repository QA.

## OpenSpec

Active changes live in `openspec/changes/`. Archive with
`openspec archive <id> --yes` so deltas merge into `openspec/specs/`.
`openspec/` is not published.

## Release

Bump `package.json` and `VD3_VERSION` together. `pnpm release` builds then
publishes; do not publish from a docs-only or incomplete branch.

Coverage includes all source except generated token data. Existing fully covered
files retain their 100% thresholds; global and composable thresholds are measured
baselines, not an assertion of complete behavioral coverage. In particular, WebGL
rendering needs browser validation beyond jsdom. Library size budgets measure raw
and gzip bytes; docs separately gate application entry assets.
