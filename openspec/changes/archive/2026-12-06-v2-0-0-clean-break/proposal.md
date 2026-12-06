# Proposal: v2.0.0 Clean-Room Break & Component Upgrades

## Why

VD3 v2.0.0 landed as a clean-room major release that sheds every third-party license, font binary, and Open Color token from `@vanduo-oss/vd3`, replaces inherited components/effects with first-party rewrites (`Flex Deck`, `Water Field`, `Seemore Glass Navbar`), upgrades ten core components and composables (`VdStepper`, `VdDatepicker`, `VdTimepicker`, `useSlider`, `VdSlider`, `VdSwitch`, `VdButton`, `VdButtonGroup`, `VdFlow`, `VdCodeSnippet`), and aligns `SKILL.md` and `CHANGELOG.md`. Because those commits (`7a96c6b`, `a0fcdf1`) landed directly on `main` without an OpenSpec change record, this retroactive change reconciles `openspec/specs/` with shipped code and adds an automated spec-drift guard (`pnpm run test:specs`).

## What Changes

- **Major semver break (`2.0.0`)**:
  - **Zero third-party licenses**: Delete `THIRD-PARTY-LICENSES`, vendored Phosphor font files (`icons/phosphor/**`, `css/icons/icons.css`), Open Color primitive tokens (`tokens/primitive/color.tokens.json`, `--vd-oc-*`, `[data-palette="open-color"]`), and the redundant `./css/core` subpath export (`dist/vd3-core.*`).
  - **Fibonacci-only built-in palette + pluggable palettes**: Make Fibonacci (`DEFAULTS.PALETTE = "fibonacci"`) the sole built-in palette with `FAMILIES.secondary = goldenHue(5)` (seafoam teal `#00be90`), and add `paletteOptions` / `setPaletteOptions()` / `getPaletteOptions()` for consumer-supplied palettes.
  - **First-party inline SVG icons + pluggable icon packs**: Add `BUILTIN_ICON_PACK`, `useIconPack`, `setIconPackOptions`, `getIconPackOptions`, `setDefaultIconPack`, `getDefaultIconPack`, `setIconPack`, `resetIconPack`, `resolveIcon`, and `<VdIcon>` inline SVG rendering.
  - **Clean-room rewrites & renames**: Replace `expanding-cards.css` / `useExpandingCards` with **Flex Deck** (`flex-deck.css`, `useFlexDeck`, `<VdFlexDeck>`, `FlexDeckItem`); replace `liquid-gradient.css` / `createLiquidGradient` / `useLiquidGradient` with **Water Field** (`water-field.css`, `createWaterField`, `useWaterField`); unify `.vd-navbar-glass` into Seemore Glass Navbar.
  - **New SFCs & composable upgrades**: Ship `<VdStepper>` (`StepperStep`), `<VdDatepicker>` (`DateRangeValue`), `<VdTimepicker>`, and `useSlider`; upgrade `VdSlider`, `VdSwitch`, `VdButton`, `VdButtonGroup`, `VdFlow`, `useStepper`, `useDatepicker`, `useTimepicker`, `useFlow`, and `VdCodeSnippet` (`toggleLabel` `"Show Code"`, `expandedLabel` `"Hide Code"`).
  - **Spec drift guard**: Add `scripts/check-specs.mjs` (`pnpm run test:specs`) to fail CI whenever `openspec/specs/` contains retired v1 terms or omits exported `Vd*` / `use*` symbols.

## vd2 / v1.9 -> v2.0 Migration Notes

- Remove any `@import "@vanduo-oss/vd3/css/core"` (use `@vanduo-oss/vd3/css` only).
- Replace `var(--vd-oc-*)` references with `--vd-primary-*` / `--vd-fib-*` or register an external palette pack via `paletteOptions`.
- Replace raw `<i class="ph ...">` font expectations inside `@vanduo-oss/vd3` with `<VdIcon>` and optional `iconPackOptions` / `setIconPack()`.
- Rename `useExpandingCards` -> `useFlexDeck` (or `<VdFlexDeck>`) and `.vd-expanding-cards*` -> `.vd-flex-deck*`.
- Rename `useLiquidGradient` / `createLiquidGradient` -> `useWaterField` / `createWaterField` and `.vd-liquid-gradient*` -> `.vd-water-field*`.
- Update `VdCodeSnippet` toggle assertions from `"View Code"` to `"Show Code"` / `"Hide Code"`.

## Non-goals

- Shipping third-party palettes (`open-color`, `radix`, `catppuccin`) or third-party icon packs (`phosphor`, `lucide`, etc.) inside `@vanduo-oss/vd3` (they live only in consumer docs shells).
- Adding runtime dependencies beyond the `vue >=3.3.0` peer dependency.
- Documenting golden-section layout components (`VdGoldenSection` / `VdGoldenBento`), which belong to a subsequent change (`add-golden-sections`).
