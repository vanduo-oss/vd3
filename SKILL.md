---
name: vanduo-vd3
description: Use when building Vue 3 interfaces with @vanduo-oss/vd3 components, composables, and theme tokens or answering package API questions.
---

# Vanduo Vue 3

Install `@vanduo-oss/vd3` alongside Vue. Import components by name. Use `app.use(VanduoVue, options)` to set theme defaults or storage keys.
The plugin does not register components; keep named imports in each component.

Import **one** base stylesheet once in the app entry:

```ts
import "@vanduo-oss/vd3/css";
```

Use `@vanduo-oss/vd3/css/core` instead when bundled icon fonts are unnecessary.
It includes component styles; it is not tokens-only. Import resolved token data
from `@vanduo-oss/vd3/tokens.json` when tooling needs JSON.

Text fonts are not bundled. Built-in `data-font` keys only switch a stack in
the stylesheet; the host supplies `@font-face` rules, or uses `system`.
Pass any faces the product offers before the theme model reads storage, and
include the default font key in that list:

```ts
app.use(VanduoVue, {
  fontOptions: [
    { key: "system", name: "System Default" },
    { key: "brand", name: "Brand Sans", family: '"Brand Sans", sans-serif' },
  ],
});
```

`family` and `mono` set `--vd-font-family-sans` / `--vd-font-family-base` and
`--vd-font-family-mono` inline. Omit them to keep the `[data-font]` rules.
`setFontOptions()` / `getFontOptions()` change the same catalog.
`VdThemeCustomizer` accepts it with `:fonts` and can hide the control with
`:show-font="false"`.

## Tasks

- [Modal and toast](recipes/modal-toast.vue): complete component with local
  `v-model:open` state, a Save action, and a toast container. Mount one toast
  container per app. Verify Save closes the dialog, announces success, and
  returns focus to the trigger.
- [Tooltip](recipes/tooltip.vue): one focusable child, tooltip text, placement,
  and a click event. Verify pointer hover and keyboard focus show the tooltip;
  Escape closes it without moving focus.

Copy the relevant recipe into the app; preserve the app's existing CSS and
initialization choices. Compose existing components before adding custom DOM
behavior. Confirm props/events in [public declarations](dist/index.d.ts) (built by `pnpm build` in a source clone); do not infer a component API from a CSS demo.

## State and server rendering

Theme preferences and the toast queue currently live at module scope. Multiple
Vue apps using the same module instance share them. A storage prefix changes
browser keys, not state ownership. Do not enqueue personalized toasts or change
per-user theme state during server rendering. Static SSR shells are supported;
personalized multi-app/request isolation requires an app-owned state boundary.

`themePersistence: false` on `app.use(VanduoVue, …)` (or `setThemePersistence(false)`
before theme consumers exist) stops automatic localStorage reads and writes.
Controls still share reactive state. Call `loadPreference()` and
`persistPreference()` when the app owns saved choices. The flag is module-global.
`VdThemeCustomizer` supports three `variant` modes: `"panel"` (320px slide-in
editor, default), `"swatches"` (hinged primary-only fan), and `"studio"`
("Studio Unfold" — single-curve smooth glide from the host dock/navbar edge into
Theme Studio with `studioSize` `"full"` XL 360-degree golden-ratio flared-bulb
swatch rosettes + rich Typography/Radius/Motion mini-demos or `"compact"`
twin-ring card, `studioAlign` `"dock-end" | "center" | "trigger"`, `showScheme`
`Light | Dark | System` switcher, `copyable` `setThemeDefaults(...)` snippet
action, and optional `:favicon` sync). Both `"studio"` and `"panel"` offer a
`Unified | Split` primary color scope switch (`PrimaryColorMode = "unified" | "split"`,
also configurable via `setThemeDefaults({ PRIMARY_MODE, PRIMARY_LIGHT, PRIMARY_DARK })`
typed as `ThemeDefaultsInput`). Controlled primary instances emit
`update:primary` for hover previews and `select:primary` when a swatch is
chosen. Studio neutral rosettes preview on hover the same way: uncontrolled
instances write the theme singleton and restore it on leave, and controlled
instances emit `update:neutral` for the preview and `select:neutral` on click.
`select:primaryMode`, `select:theme`, `select:neutral`, `select:font`,
`select:radius`, `select:motion`, `select:palette`, `copy`, and `reset` report
explicit commits across controls so app-owned stores can persist only committed
selections.

Keep browser behavior in mounted components. Use sanitized text for untrusted
content; enabling `allowStyle` in `sanitizeHtml` is for trusted input only.

Run the consumer build and test the actual interaction with the chosen light and
dark theme. Package declarations establish the API; a passing build does not
establish contrast, focus behavior, or screen-reader usability.

## API inventory

Components are named imports; the plugin does not register them. See the
[component guides](https://vd3.vanduo.dev/) and declarations for props and slots.

**Layout primitives:** `VdBox`, `VdCenter`, `VdCover`, `VdFrame`, `VdInline`, `VdStack`, `VdSwitcher`.

**Components A–F:** `VdAccordion`, `VdAlert`, `VdAuthCard`, `VdAvatar`, `VdBadge`, `VdBreadcrumb`, `VdButton`, `VdButtonGroup`, `VdCard`, `VdCheckbox`, `VdCheckboxGroup`, `VdChip`, `VdCodeSnippet`, `VdColorRosette` (with type `ColorRosetteOption`), `VdCollection`, `VdCustomSelect`, `VdDataTable`, `VdDocSearch`, `VdDock`, `VdDockItem`, `VdEmptyState`, `VdExpandTransition`, `VdFab`, `VdFlow`, `VdFooter`, `VdForgotPassword`.

**Components G–P:** `VdGlobalSearch`, `VdIcon`, `VdImageBox` (with type `VdImageItem`), `VdInput`, `VdLogin`, `VdMenu`, `VdModal`, `VdNavbar`, `VdOffcanvas`, `VdOtpInput`, `VdPagination`, `VdPreloader`, `VdProgress`.

**Components R–T:** `VdRadioGroup`, `VdRating`, `VdSelect`, `VdSeparator`, `VdSidenav`, `VdSignUp`, `VdSkeleton`, `VdSlider`, `VdSpinner`, `VdSwitch`, `VdTable`, `VdTabs`, `VdThemeCustomizer`, `VdThemeSwitcher`, `VdToast`, `VdToastContainer`, `VdTransition`, `VdTooltip`, `VdTransfer`, `VdTree`, `VdTreeNode`.

**43 composable modules** (module names, not a claim that each exports a same-named function):

`useAffix.ts`, `useClickOutside.ts`, `useDatepicker.ts`, `useDocSearch.ts`, `useGlobalSearch.ts`, `useDockBrandSpin.ts`, `useDockOrientation.ts`, `useDraggable.ts`, `useDropdown.ts`, `useExpandingCards.ts`, `useFlow.ts`, `useFocusTrap.ts`, `useGlass.ts`, `useGrid.ts`, `useImageBox.ts`, `useKeyboardNav.ts`, `useLazyLoad.ts`, `useLiquidGradient.ts`, `useMorph.ts`, `useMorphBadges.ts`, `useMotion.ts`, `useNavbarGlassScroll.ts`, `useParallax.ts`, `usePopover.ts`, `useRipple.ts`, `useScrollspy.ts`, `useSearch.ts`, `useSidenav.ts`, `useSpotlight.ts`, `useStepper.ts`, `useSuggest.ts`, `useSurface.ts`, `useTableState.ts`, `useTabs.ts`, `useTheme.ts`, `useThemeBridge.ts`, `useThemeFavicon.ts`, `useTimeline.ts`, `useTimepicker.ts`, `useToast.ts`, `useTooltips.ts`, `useValidate.ts`, `useWaypoint.ts`.

**Theme functions:** `useThemePreference()`, `useThemeBridge()`, `useThemeFavicon()`, `setThemeDefaults`,
`getThemeDefaults`, `setDefaultPrimaryMode`, `getDefaultPrimaryMode`, `setFontOptions`, `getFontOptions`, `setStoragePrefix`,
`getStoragePrefix`, `loadPreference`, `applyPreference`, `persistPreference`.
The module named useTheme does not export a same-named callable.

**Motion functions:** `useReducedMotion()`, `setMotion`, `getMotion`, `fibDurationForHeight`, `motionMode`.

Theme attributes on `<html>` are `data-palette`, `data-primary`, `data-neutral`,
`data-radius`, `data-theme`, `data-font`, and `data-motion`. They resolve to `--vd-*` properties.
Storage keys default to the `vanduo-` prefix; preferences include palette,
primary-color, neutral-color, radius, theme-preference, font-preference, and motion.
Filled surfaces use `--vd-text-on-primary`, `--vd-text-on-primary-hover`, and
`--vd-text-on-status`. Preserve these when customizing bright fills.

**Optional export:** `@vanduo-oss/vd3/highlight` provides `highlightCode` and `highlight`.
Both emit escaped token markup for `VdCodeSnippet`; without a highlighter it renders text.

**Form types:** `VdRadioOption`, `VdRadioGroupProps`, `VdSelectOption`, `VdSelectProps`
are re-exported from the package root for typing `VdRadioGroup` and `VdSelect` props.
