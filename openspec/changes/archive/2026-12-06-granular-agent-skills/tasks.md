# Tasks: Granular Per-Export Agent Skills

- [x] Implement `scripts/generate-skills.mjs` and add `"skills:generate"` + `"skills"` in `package.json` `files`
- [x] Generate all 73 `skills/components/*.md` + 45 `skills/composables/*.md` files and `skills/recipes/*.md`
- [x] Author accurate `## Usage & gotchas` and `## Minimal example` sections for every skill file
- [x] Rewrite `SKILL.md` as a lean index linking all `skills/` files and live `.md` docs
- [x] Update `scripts/check-skills.mjs` to enforce 1:1 coverage, freshness, and non-empty usage sections
- [x] Run `pnpm run build && pnpm run test && pnpm run test:skills && pnpm run test:specs && pnpm run format:check`
