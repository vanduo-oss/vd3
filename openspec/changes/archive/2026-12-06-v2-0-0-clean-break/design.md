# Design: v2.0.0 Clean-Room Break & Component Upgrades

## Architecture

- **Pure Vue 3 only**: Zero `window.Vanduo*` globals, zero IIFE loaders, zero new runtime npm dependencies (`vue >=3.3.0` peer only).
- **SSR safety**: Every new composable (`useSlider`, `useFlexDeck`, `useWaterField`, `useIconPack`) and component (`VdStepper`, `VdDatepicker`, `VdTimepicker`, `VdFlexDeck`) guards browser APIs inside `onMounted` / `onUnmounted` or `typeof window` checks so `vite-ssg` prerendering stays clean.
- **License purity**: `scripts/build-tokens.mjs` and `scripts/build-css.mjs` read only first-party `tokens/` and `css/` sources; `tests/dist-purity.spec.ts` guards `dist/` against `THIRD-PARTY-LICENSES`, `dist/icons/phosphor`, `dist/vd3-core.*`, and `--vd-oc-*`.
- **Motion & class coverage**: All transitions use Fibonacci `--vd-duration-*` tokens (`scripts/check-motion-tokens.mjs`), and every `vd-*` class in `src/components/*.vue` and `src/composables/*.ts` resolves in `dist/vd3.min.css` (`scripts/check-class-coverage.mjs`).
- **Automated spec parity**: `scripts/check-specs.mjs` inspects `dist/index.d.ts` via the TypeScript compiler API and validates `openspec/specs/` against exported symbols, forbidden retired terms, and `openspec validate --specs --strict` (when the `openspec` binary is available).
