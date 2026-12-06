# Design: Granular Per-Export Agent Skills

- `scripts/generate-skills.mjs` loads `dist/index.d.ts`, `dist/components/**/*.vue.d.ts`, and `dist/composables/*.d.ts` into a `ts.Program` and uses `ts.TypeChecker` to extract props, emits, slots, exposed methods, composable function signatures, and exported types deterministically.
- Marker comments `<!-- api:begin (generated — do not edit) -->` and `<!-- api:end -->` separate machine-generated API reference from hand-authored `## Usage & gotchas` and `## Minimal example` sections so regeneration never overwrites human/agent guidance.
- `scripts/check-skills.mjs` runs `generate-skills.mjs --check` in addition to validating frontmatter, `SKILL.md` links, `files` inclusion of `skills/`, and typechecked `recipes/*.vue`.
