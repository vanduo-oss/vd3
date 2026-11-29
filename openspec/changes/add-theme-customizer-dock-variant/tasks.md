# Tasks — Theme Customizer `studio` Variant, `Unified | Split` Scope & Brand Sync

- [x] 1. Expand `tokens/customizer/options.json`, `tokens/primitive/color.tokens.json`, `scripts/generate-fib-palette.mjs`, `css/core/colors.css`, `css/core/tokens.css`, and `DOCK_TINTS` to 24 primary colors and 12 neutral scales with WCAG >= 4.5:1 contrast.
- [x] 2. Add `PrimaryColorMode` (`"unified" | "split"`) to `src/composables/useTheme.ts`, `--vd-brand-*` tokens to `css/core/tokens.css`, and `src/composables/useThemeFavicon.ts` exported from `src/index.ts`.
- [x] 3. Upgrade `VdThemeCustomizer` to `variant="studio"` with `studioSize` (`"full" | "compact"`, default `"full"`), named Color System section (`Unified | Split` + `Open Color | Fibonacci`), XL 360-degree swatch-blade rosettes + rich Typography/Radius/Motion mini-demos, `:favicon`, and single-surface continuous rAF dock-emerging line -> studio morph choreography.
- [x] 4. Update `CHANGELOG.md`, `SKILL.md`, and unit/type/token-sync/favicon/primary-mode tests; verify full `vd3` build and QA gates pass.
- [x] 5. Preview studio neutral rosettes on hover and restore the committed neutral on leave; a click still commits. Controlled `neutral` emits `update:neutral` for the preview.
