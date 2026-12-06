# Proposal: Granular Per-Export Agent Skills

## Why

`SKILL.md` previously held the entire package narrative and flat inventory in one file without per-component props/emits/slots or composable signatures, forcing agents to read `.d.ts` declarations or full source. Restructuring `SKILL.md` into a lean index pointing to granular per-export files under `skills/` (each pairing a generated API block from `dist/` with hand-written usage/gotcha guidance and a link to the docs `.md` page) makes agent lookup fast, accurate, and drift-proof.

## What Changes

- Convert `SKILL.md` into a lean index with install, CSS, theme/SSR/verification rules, recipe links, and compact tables mapping every component and composable to `skills/...` and live `https://vd3.vanduo.dev/...md` docs.
- Add `scripts/generate-skills.mjs` (`pnpm run skills:generate`) using the existing `typescript` compiler API (zero new dependencies) to generate/refresh `<!-- api:begin --> ... <!-- api:end -->` blocks in `skills/components/*.md` (73 files) and `skills/composables/*.md` (45 files) from `dist/**/*.d.ts`.
- Add `skills/recipes/{golden-sections,modal-toast,tooltip}.md` and hand-written `## Usage & gotchas` + `## Minimal example` blocks for all 118 component/composable files.
- Add `"skills"` to `package.json` `files` and upgrade `scripts/check-skills.mjs` to enforce 1:1 export coverage, non-empty usage sections, fresh generated API blocks (`--check`), and valid links.

## Non-goals

- Adding runtime or dev dependencies (reuses installed `typescript` compiler API).
- Changing component or composable runtime code.
