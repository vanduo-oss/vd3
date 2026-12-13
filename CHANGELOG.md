# Changelog

All notable changes to `@vanduo-oss/vd3` are documented here. This file
tracks the package only — never docs-site content.

## Unreleased

- **Maintenance mode**: no new features; critical/security fixes only until the 2027-01-15 patch freeze. The repository will be archived on **2027-01-31** and the npm package is deprecated. See the [pinned announcement issue](https://github.com/vanduo-oss/vd3/issues/44).

## 2.0.0 — 2026-12-05

### Breaking Changes

- **Zero third-party licenses**: Removed `THIRD-PARTY-LICENSES` and all third-party licensed code and assets from `@vanduo-oss/vd3`.
- **Fibonacci-only built-in color system**: Removed Open Color (`tokens/primitive/color.tokens.json`, `--vd-oc-*` tokens, `[data-palette="open-color"]`). **Fibonacci** is now the sole built-in palette and default (`DEFAULTS.PALETTE = "fibonacci"`). External palettes plug in via `paletteOptions` / `setPaletteOptions()` and `[data-palette="..."]` CSS overrides.
- **Zero bundled icon fonts**: Removed vendored Phosphor font files (`icons/phosphor/**`, `css/icons/icons.css`) and the redundant `@vanduo-oss/vd3/css/core` export (`dist/vd3-core.*`). `VdIcon` and all internal component chrome now render minimal first-party Vanduo inline SVGs by default, with live switching via `iconPackOptions` / `setIconPackOptions()` / `setIconPack()`.
- **Clean-room rewrites & Vanduo-native renames**:
  - `expanding-cards.css` / `useExpandingCards` → **Flex Deck** (`flex-deck.css`, `useFlexDeck`, `<VdFlexDeck>`, `.vd-flex-deck*`) with Fibonacci golden-track defaults and global `--vd-radius-scale` adherence.
  - `liquid-gradient.css` / `createLiquidGradient` / `useLiquidGradient` → **Water Field** (`water-field.css`, `createWaterField`, `useWaterField`, `.vd-water-field*`) with an original golden-angle harmonic domain-warped WebGL shader and GPU-native concentric ripple ring buffer.
  - `.vd-navbar-glass` → **Seemore Glass Navbar** unified on Vanduo's `137.508deg` golden-angle specular sheen and `--vd-radius-scale` capsule geometry.
- **`<VdCodeSnippet>` toggle labels**: `toggleLabel` now defaults to `"Show Code"` (was `"View Code"`), and a new `expandedLabel` prop (default `"Hide Code"`) is shown while the snippet is expanded — the header no longer reads "View Code" when the code is already visible.

### Added

- **AI Chat component family (85 components / 47 composables total)**: `VdChat`, `VdChatMessages`, `VdChatMessage`, `VdChatPrompt`, `VdChatPromptSubmit`, `VdChatTyping`, `VdChatShimmer`, `VdChatReasoning`, `VdChatTool`, `VdChatAttachment`, `VdChatPalette` (modal / drawer / draggable-resizable floating window with viewport-clamped geometry and optional `vanduo-chat-*` persistence), plus the general-purpose XSS-safe `VdMarkdown` component and `renderMarkdown()` renderer (code fences highlighted via the built-in `highlightCode`).
  - **`useChat()`**: headless, transport-agnostic chat state machine (`messages`, `status: ready|submitted|streaming|error`, `send`, `stop`, `regenerate`, `setMessages`, `clear`, `remove`) over an AI-SDK-aligned data model (`ChatMessage { id, role, parts[] }` with typed `text|reasoning|tool|file|source` parts) — no vendor SDK dependency.
  - **`useChatWindow()`** + pure geometry helpers (`clampChatWindowPoint`, `clampChatWindowSize`, `resizeChatWindowBox`, `CHAT_WINDOW_*` constants) for the floating window.
  - New `css/components/chat.css` (`vd-chat-*` / `vd-markdown-*` classes, motion tokens only, reduced-motion safe) and 8 new built-in icons (`arrow-up`, `stop`, `paperclip`, `image`, `bot`, `user`, `dots-three`, `wrench`).
  - New `ai-chat` recipe (`recipes/ai-chat.vue`, `skills/recipes/ai-chat.md`) and granular skills for every new export.
- **Pluggable Palette & Icon Pack APIs**: `setPaletteOptions`, `getPaletteOptions`, `useIconPack`, `setIconPackOptions`, `getIconPackOptions`, `setDefaultIconPack`, `getDefaultIconPack`, `setIconPack`, `resetIconPack`, `resolveIcon`, `BUILTIN_ICON_PACK`, plus `VdThemeCustomizer` `:palettes` / `:iconPacks` / `@select:iconPack` support.
- **`<VdFlexDeck>` component**: First-class Vue 3 Flex Deck component with `v-model`, `#item`/`#icon` slots, and full keyboard navigation.
- **Granular per-export agent skills (`skills/`)**: Lean `SKILL.md` index backed by 85 `skills/components/*.md`, 47 `skills/composables/*.md`, and `skills/recipes/*.md` files with compiler-verified API blocks (`pnpm run skills:generate`).
- **`<VdStepper>`, `<VdDatepicker>`, `<VdTimepicker>`, `<VdGoldenSection>`, `<VdGoldenBento>`, and `useSlider`**: New first-class Vue 3 components (with `StepperStep`, `DateRangeValue`, `GoldenSectionVariant`, `GoldenSectionOrientation`, `GoldenSectionAspect`, `GoldenSurfaceName`, and `GoldenBentoDirection` types), golden-ratio stage/bento CSS (`components/golden-section.css`) and recipes (`recipes/golden-section-row.vue`, `recipes/golden-bento.vue`), plus `useSlider` CSS progress sync composable.
- **Core Component Polishing**:
  - **Stepper**: Directional `circle -> rail -> circle` GPU-composited (`scaleX` / `scaleY`) progression, automatic checkmark/number swapping in `useStepper`, unified `--vd-color-primary` steps (with `.vd-stepper-success` opt-in), and centered vertical rails.
  - **Datepicker & Timepicker**: Nuxt-inspired `« [ ‹ ] Month Year [ › ] »` header with keyboard-focusable title drill-up, inline calendar mode, date-range selection, `Today`/`Clear` & `Now`/`Clear` footers, and dual-mode (`columns` + `list`) Timepicker with trailing input icons.
  - **Slider & Switch**: Live `--vd-slider-progress` track fill, `:focus-visible` thumb halo, ticks/marks, floating tooltip, dual-thumb range mode (`v-model="[min, max]"`), and rebalanced golden-ratio Switch pills (`34×20`, `44×26`, `55×34`) preserving checked contrast when disabled.
  - **Button, Button Group & Flow**: True `1:1` `.vd-btn-icon` + `.vd-btn-circle`, neutral `.vd-btn-outline`, solid `.vd-btn-group` segment dividers, segmented `v-model` & `toolbar` roving keyboard nav on `VdButtonGroup`, frosted high-contrast `VdFlow` controls, `>=24×24px` indicator targets, WCAG Pause/Play autoplay toggle, and full `VdFlow` prop parity.

## 1.9.5 — 2026-11-30

### Added

- **Studio motion sequences (`studioMotion`, `studioMotionSpeed`)** — `VdThemeCustomizer` `variant="studio"` opens, closes, and switches Full ↔ Compact with compositor WAAPI tracks (`transform`, `opacity`, `clip-path`) instead of a `requestAnimationFrame` geometry morph. `StudioMotion` is `"spring"` (default), `"scale"`, `"hinge"`, `"wipe"`, or `"rise"`. `StudioMotionSpeed` is `1 | 2 | 3 | 5` (default `1`) and multiplies those durations. The surface and the Full-mode backdrop share one clock. Interrupting a running open or close reverses those animations in place. `prefers-reduced-motion` and motion off still snap.
- **Studio glass presets (`studioGlass`)** — `StudioGlass` is `"oola-frost"` (default), `"oola-sheer"`, `"oola-smoke"`, `"tinted-frost"`, or `"solid"`, applied as `glass-*` on `.vd-theme-customizer-studio`. `oola-sheer` is the more transparent plate, `oola-smoke` stays dark in both color schemes (and sets `--vd-text-on-primary` to `#090b10` when the primary is `black`), `tinted-frost` keeps the subtle primary radial aura, and `solid` is the dense high-opacity plate.
- **Studio size persistence (`persistStudioSize`)** — when `true` (default `false`), Full / Compact is stored under `studioSizeStorageKey` or `${getStoragePrefix()}studio-size`. A stored size is restored on mount and emitted as `update:studioSize` when it differs from the prop. User toggles write storage; later `studioSize` prop updates do not.
- **Studio `title` prop** — sets the studio header and dialog `aria-label` (default `"Theme Customizer"`).
- **Dual-weight swatches trigger** — swatches and studio triggers stack Phosphor regular and fill `ph-swatches` icons (`.tc-trigger-icon-outline` / `.tc-trigger-icon-fill`) and crossfade them with `aria-expanded`. The transition is removed under `prefers-reduced-motion` and `data-motion="off"` / `"reduce"`.

### Changed

- **Default studio glass (`oola-frost`)** — the resting surface is a neutral frost with no primary wash. Light fill is `70%` of `--vd-bg-primary` (was `90%`); dark fill is `60%` of `#050608` (was `92%` of `#0a0c11`). Blur, saturate, and shadow come from `--tc-studio-blur`, `--tc-studio-saturate`, and `--tc-studio-shadow` (default blur `22px`, saturate `1.28`). The previous primary radial image now belongs only to `tinted-frost`.
- **Studio backdrop** — the dim stays mounted and is active only while Full mode is open. It is a flat `rgba(5, 7, 12, 0.18)` with no `backdrop-filter`, so closing does not flash a blur.

### Fixed

- **Studio dock placement** — the surface is limited to the open side of a top, bottom, left, or right dock via `--tc-surface-max-w` and `--tc-surface-max-h`, so it stays against the host edge instead of overlapping the bar or leaving the viewport. Left and right docks also clamp the top edge to the measured panel height.

## 1.9.4 — 2026-11-29

### Added

- **Fibonacci and golden-ratio surfaces** — eight backdrop variants (`.vd-surface-phi-radial`, `.vd-surface-golden-wave`, `.vd-surface-fib-lattice`, `.vd-surface-golden-prism`, `.vd-surface-phyllotaxis`, `.vd-surface-spiral`, `.vd-surface-vortex`, `.vd-surface-caustic`) plus focal tokens `--vd-golden-angle`, `--vd-golden-angle-conj`, and `--vd-surface-focal-*`. Primary washes mix with `color-mix(in oklab, …)`.
- **Seemore Glass phi upgrades** — the rim sheen follows `137.508deg` with 38.2% / 61.8% falloff. `.vd-glass-caustic` adds prismatic rim refraction and `.vd-glass-obsidian` adds opt-in dark frost. Both join the reduced-transparency solid fallback.
- **`useSurface` composable** — optional focal drift for `[data-surface-drift]` and pointer parallax for `[data-surface-parallax]`, paused off-screen and disabled under `prefers-reduced-motion`.

### Changed

- **Surface intensity steps** — `.vd-surface-3` and `.vd-surface-8` now use powers of φ (`0.618` / `0.786` and `1.272` / `1.272`). Added `.vd-surface-2` (`0.382` / `0.618`) and `.vd-surface-13` (`1.618` / `1.382`). `prefers-contrast: more` raises surface contrast to `1.382`. `.vd-glass-adaptive` uses the golden-angle axis and `oklab` mixes while staying on theme wash tokens.

### Fixed

- **Theme Studio narrow layout** — Full mode no longer scrolls sideways when the surface is clamped to a narrow viewport. The surface sizes from the layout viewport instead of `100vw`, clips horizontal overflow, and wraps the header actions from its own width for both Full and Compact.
- **Theme Studio neutral hover preview** — hovering a neutral rosette swatch previews that scale immediately and restores the committed neutral when the pointer leaves, matching primary. A click still commits. Controlled studios emit `update:neutral` for the preview and `select:neutral` on commit.

## 1.9.3 — 2026-11-29

### Added

- **`VdColorRosette` color wheel** — controlled radiogroup (`options`, `modelValue`, `shape="blade" | "dot"`) with the golden-ratio flared paddle or a compact dot ring. Studio Full and Compact wheels are this component. It does not read or write the theme; hover and selection are emitted for the caller.
- **`VdThemeCustomizer` Studio Unfold (`variant="studio"`) with `Full` & `Compact` modes** — glides a single Seemore-glass surface (`.vd-tc-studio-surface`) directly out from the host `.vd-dock` / `.vd-navbar` edge (`610ms` open / `377ms` fold, no intermediate pause stop or ghost element), aligned via `studioAlign` (`"dock-end"` default, `"center"`, or `"trigger"`). Defaults to `studioSize="full"` (XL modal with side-by-side twin 360-degree golden-ratio flared-bulb SVG swatch rosettes that share the studio width and scale to their columns, stacking only in a narrow studio container, and ~2× larger homogenous color circles across all 24 primaries and 12 neutrals, plus Typography, Border Radius, and live animated Motion specimen stages), alongside built-in header `Light | Dark | System` scheme switching (`showScheme`), one-click `setThemeDefaults(...)` snippet copy (`copyable`), and `Compact` twin-ring card toggle.
- **`Unified | Split` primary color scope (`PrimaryColorMode` & `ThemeDefaultsInput`)** — `useThemePreference()` and `setThemeDefaults()` (`VanduoVue` `themeDefaults`) support `PRIMARY_MODE` (`"unified" | "split"`, default `"unified"`), `PRIMARY_LIGHT`, and `PRIMARY_DARK`, persisting `{prefix}primary-mode`, `{prefix}primary-color-light`, and `{prefix}primary-color-dark` so consumers and users can choose between one shared brand hue across Light/Dark or independent Light and Dark primaries (with a live Sun/Moon dual-swatch readout in `studio` and `panel`).
- **Dynamic SVG favicon sync (`useThemeFavicon`) & `--vd-brand-*` tokens** — added `useThemeFavicon()`, `sanitizeFaviconColor()`, `:favicon` on `VdThemeCustomizer`, and `--vd-brand-lobe-light` / `--vd-brand-lobe-mid` / `--vd-brand-lobe-dark` / `--vd-brand-ring` / `--vd-brand-stroke` CSS tokens so tab favicons and SVG brand marks update live with primary selection and hover previews.
- **Expanded 24-primary & 12-neutral color system** — added 6 high-chroma primary scales (`crimson`, `vermilion`, `gold`, `forest`, `cobalt`, `deep-purple`) and 6 temperature-graded neutral scales (`obsidian`, `graphite`, `mist`, `ash`, `taupe`, `sand`) across Open Color, Fibonacci, WCAG >= 4.5:1 `--vd-text-on-primary` rules, and `DOCK_TINTS`.
- **Backward-compatible `VdTabs` named panel slots (`#panel-<id>`) and `stable` prop** — enables CSS Grid tallest-pane height stacking (`.vd-tabs-stable` and inside `.vd-modal`) for SFC `VdTabs` consumers while keeping default `<slot />` behavior unchanged.

### Fixed

- **Plugin `motion` option persistence** — `VanduoVue` now initializes stored motion preferences before applying `options.motion` (with `{ persist: false }`), so stored user choices are no longer overwritten on install, and `initMotion(true)` deduplicates `matchMedia` listeners.
- **Overlay scroll-lock, focus trap & lifecycle** — added reference-counted body scroll locking across `VdSidenav`, `VdOffcanvas`, and `useSidenav`; added focus trapping and Escape handling to `VdSidenav`; guarded async `nextTick()` paths in `VdModal` and `VdOffcanvas` against unmount races; deferred focus restoration to `after-leave`; and cleaned up detached roving-tab DOM refs.
- **Accessibility & copy feedback** — eliminated nested interactive `<button>` inside `role="button"` when `VdChip` is both `clickable` and `dismissible`; added `aria-live="polite"` copy status, failure handling, and unmount timer cleanup in `VdCodeSnippet`.
- **Multi-line motion token guard** — updated `scripts/check-motion-tokens.mjs` to inspect full multi-line CSS declarations and tokenized remaining raw durations/delays in `dock.css` and `theme-customizer.css`.

## 1.9.2 — 2026-11-19

### Added

- **`2xl` viewport-bounded Golden Ratio modal tier** — added `size="2xl"` (`min(95dvw, 95dvh × φ)`) on `VdModal` along with `.vd-modal-panel-2xl`, `.vd-modal-2xl`, and `--vd-modal-width-2xl` so near-fullscreen dialogs expand to 95% of the limiting viewport axis while preserving the 1.618:1 landscape frame.
- **Default `golden` and `stableHeight` modal props** — `VdModal` enforces landscape Golden Ratio minimum proportions (`golden = true`, opt out via `:golden="false"` / `.vd-modal-auto-height`) and prevents height jumping across tab switches (`stableHeight = true`, opt out via `:stable-height="false"` / `.vd-modal-dynamic-height`) using `ResizeObserver` floor tracking (`--vd-modal-stable-min-height`).
- **CSS Grid stable tab-pane stacking** — added `.vd-tabs-stable .vd-tab-content` and `.vd-modal:not(.vd-modal-dynamic-height) .vd-tab-content` grid stacking rules in `tabs.css` so tabbed dialogs immediately size to their tallest tab pane on open.

### Changed

- **Fibonacci modal width ladder & viewport fit** — shifted default modal sizes up one Fibonacci step (`sm: 377px`, `md: 610px`, `lg: 987px`, `xl: 1280px`) with landscape Golden Ratio minimum heights, viewport-clamped `--vd-modal-max-height`, safe `margin: auto` flex centering, pinned header and side-by-side `.vd-modal-footer` actions (`flex-wrap: nowrap` above `360px`), and scrollable `.vd-modal-body` with `overscroll-behavior: contain` on the modal, backdrop, and body.
- **Tab content breathing room** — updated `.vd-tab-content` `padding-top` to `var(--vd-space-fib-21, 1.3125rem)` (`21px`).

### Fixed

- **Immediate Fibonacci modal close transition** — resolved the selector specificity collision where `.vd-modal.vd-modal-open` (`opacity: 1`) overrode `.vd-fade-leave-to` (`opacity: 0`), removing the frozen close pause and fading out immediately over `--vd-modal-leave-duration` (`144ms` / `--vd-duration-144`, `pointer-events: none`) with `--vd-motion-scale-from`-aware reduced motion support.
- **Dark-mode glass modal CSS variable inheritance** — moved dark-theme `--vd-glass-bg-opacity` and `--vd-glass-border-alpha` defaults onto `.vd-modal-glass` so inline `--vd-glass-*` overrides bound on the root inherit cleanly into `.vd-modal-panel` and `.vd-modal-glass-backdrop`.
- **Tab-aware focus trap visibility** — updated `useFocusTrap` `isVisible()` to ignore focusable elements inside inactive `.vd-tab-pane:not(.is-active)` panes and `[inert]` ancestors.

## 1.9.1 — 2026-11-14

### Changed

- **Fibonacci palette upgrade** — scaled chromatic OKLCH peak chroma by phi (`1.618`), shifted `red` / `danger` / `error` from orange-red (`27deg`) to crimson (`20deg`), added per-hue cusp-anchored step-6 lightness (`targetL6ForHue`) so warm/mid hues (`orange`–`sky`) remain vivid while preserving >= 4.5:1 WCAG contrast, and generated native Fibonacci 10-step scales (`--vd-fib-<hue>-0..9`) for all 17 chromatic customizer hues (`rose`, `amber`, `emerald`, `sky`, `purple`, `fuchsia`, and the original 11).

### Fixed

- **Fibonacci dark neutral scale calibration** — added a dedicated `NEUTRAL_L_RAMP` (`0.980` → `0.180`) for neutral scales (`gray`, `slate`, `charcoal`, `zinc`, `neutral`, `stone`) so Fibonacci dark-mode backgrounds (`step 9`, `#0e1214`–`#14110f`) and surfaces/borders (`step 7–8`) match Open Color obsidian dark tones without greyish washout while maintaining >= 4.5:1 `--vd-text-secondary` contrast.
- **Theme Customizer layout, contrast & swatch sync** — changed `.tc-neutral-grid` / `.customizer-neutral-colors` to a `3 × 2` grid (`repeat(3, minmax(0, 1fr))`) with `min-width: 0` to eliminate horizontal overflow; added dark-mode active state contrast rules for `.tc-motion-btn.is-active`; synced customizer color swatches and fan items to `--vd-fib-<hue>-6` when `[data-palette="fibonacci"]` is active; updated light-mode `--vd-text-on-primary-hover` ink for Fibonacci `amber`, `yellow`, and `lime`.
- **Dock `data-motion="off"` centering & resting scale** — scoped `html[data-motion="off"]` `transform: none !important` to `.vd-dock-nav, .vd-dock-actions` and stopped clearing resting `.vd-dock-item` `transform` under `reduce`, `off`, and `prefers-reduced-motion: reduce`, suppressing only hover/focus magnification so `.vd-dock` retains its centering and dock items never jump in size when toggling motion modes.
- **Native select indicator & customizer font-select chevron spacing** — added `-webkit-appearance: none`, `-moz-appearance: none`, `::picker-icon { display: none; content: none; }`, and `::-ms-expand { display: none; }` on native `<select>` controls and `.tc-font-select`, plus right chevron padding and `line-height` on `.tc-font-select` so WebKit/Chromium webviews render a single right-aligned chevron at normal single-line height.

## 1.9.0 — 2026-11-09

### Added

- **Fibonacci & Golden-ratio motion system** — lightweight built-in animation system with tokenized durations matching literal Fibonacci values in milliseconds (`55, 89, 144, 233, 377, 610, 987ms`) and golden easing curves (`--vd-ease-out`, `--vd-ease-in`, `--vd-ease-in-out`, `--vd-ease-linear`).
- **`VdExpandTransition` component** — WAAPI height/opacity accordion-style expand transition with adaptive Fibonacci duration selection based on content height (`fibDurationForHeight`), cancellation handling, and reduced-motion fallback.
- **`VdTransition` component** — preset wrapper around Vue `<Transition>` supporting presets `fade`, `scale`, `slide-up`, `slide-down`, `slide-left`, `slide-right`.
- **`useMotion` composable** — reactive motion mode management (`auto`, `full`, `reduce`, `off`) with SSR-safe hydration, localStorage persistence, and `useReducedMotion()`.
- **Motion controls in `VdThemeCustomizer`** — segmented buttons for Auto, Full, Reduce, and Off modes; configurable via `showMotion` prop.
- **Smooth transitions enabled by default across components** — `VdAccordion`, `VdCodeSnippet`, `VdTree`, `VdModal`, `VdOffcanvas`, `VdSidenav`, `VdAlert`, `VdChip`, `VdTabs`, `VdNavbar`, `VdMenu`, `VdCustomSelect`, `VdThemeSwitcher`, and `VdFab`.
- **`scripts/check-motion-tokens.mjs`** — build guard enforcing that transition durations use `--vd-duration-*` tokens rather than un-tokenized literal values.

### Changed

- Retokened 190+ hardcoded transition durations across `css/components` and `css/effects` to Fibonacci tokens and golden easing curves.
- **Dock 4-corner waypoint morph.** Placement changes travel through a square waypoint anchored by `dockMorphCornerOf` on the shared corner of the two edges (bottom-left, top-left, top-right, or bottom-right), with fallbacks for non-adjacent pairs. Shrink is 377ms and grow is 610ms (`DOCK_MORPH_MS`), using `--vd-duration-slow` and `--vd-duration-slower`. `data-motion="reduce"`, `data-motion="off"`, and `prefers-reduced-motion` snap to the target edge.
- Replaced legacy `*` reduced-motion duration override in `reset.css` with token-based mode switches (`[data-motion="reduce|off"]`).
- Maintained backward compatibility for legacy `--vd-transition-*` CSS properties.

## 1.8.2 — 2026-11-04

### Changed

- **Text fonts are no longer bundled.** Removed `fonts/` and `css/core/fonts.css`
  from the package and from `dist/`. Built-in `data-font` keys still switch
  `--vd-font-family-*` stacks; host apps self-host the faces, or use `system`.
- **Custom font catalogs.** `app.use(VanduoVue, { fontOptions })`,
  `setFontOptions()` / `getFontOptions()`, and `VdThemeCustomizer` props
  `fonts` and `showFont` let an app offer any faces. A font entry may set
  `family` and `mono` to apply those stacks inline; omit them to keep the
  stylesheet `[data-font]` rules. `system` and the configured default font
  stay valid when they are absent from the catalog.
- **Sidenav links restyled.** `.vd-sidenav-link` gains an icon/text `gap`, a
  fixed 1.25rem icon box for `> i` / `> .vd-icon`, weight 500 (600 when the
  item is `.active`), and a rounded `--vd-btn-border-radius` highlight;
  `.vd-sidenav-nav` items are spaced with a `gap`.
- **Bordered waypoint links are rounded.** `.vd-waypoint-nav.vd-waypoint-border a`
  uses `--vd-btn-border-radius`, so the active highlight follows the global
  radius.

### Fixed

- **Datepicker popup sizing and weekday alignment** — `useDatepicker` no longer
  stretches `.vd-datepicker-popup` to the input width, and `datepicker.css`
  sizes `.vd-datepicker-weekdays` and `.vd-datepicker-row` on 7 equal
  `--vd-dp-cell-size` tracks so weekday headers align directly over day columns.
- **Offcanvas & Sidenav body horizontal padding** — `.vd-sidenav-body` now
  applies `--vd-sidenav-padding-x` horizontally, so prose and custom content no
  longer touch the panel edges. A direct `.vd-sidenav-nav` is inset to the
  item padding so its rounded highlights align with the header, and a direct
  `.vd-sidenav-section` stays full-bleed.
- **Waypoint container scrolling** — clicking a link in `useWaypoint` now
  scrolls the configured `data-vd-waypoint-nav` overflow container instead of
  calling `scrollIntoView()` on the document, and honours
  `prefers-reduced-motion`.
- **`VdSidenav` scroll lock on unmount** — unmounting the drawer while it is
  open now releases the body scroll lock, matching `VdOffcanvas`.
- **`useSidenav` trigger state** — `[data-sidenav-toggle]` triggers get
  `aria-controls` and an `aria-expanded` that stays in sync on every open and
  close path (toggle, close button, backdrop, Escape).
- **Datepicker range tint** — `.vd-datepicker-day.is-in-range` uses
  `--vd-color-primary-alpha-10` instead of a hardcoded blue.
- **Outlined badge contrast in dark mode** — `.vd-badge-outlined` (and the
  `.vd-badge-outline` alias) now sets `color: var(--vd-text-secondary)` and
  `border-color: var(--vd-border-color)` so un-tinted outlined badges remain
  legible on dark surfaces instead of inheriting `--vd-text-on-status` (black).

## 1.8.1 — 2026-11-02

### Added

- **`VdImageBox` component** — exports `VdImageBox` and `VdImageItem`, supporting
  `grid`, `masonry`, `bento`, `filmstrip`, and `single` gallery layouts,
  Fibonacci gaps (`fib-5`, `fib-8`, `fib-13`, `fib-21`), aspect ratios (`auto`,
  `1-1`, `4-3`, `16-9`, `3-4`, `golden`), and `captionDisplay` (`lightbox`,
  `overlay`, `below`).
- **`useImageBox` gallery navigation** — grouped triggers via
  `data-image-box-group`, previous/next lightbox controls,
  `ArrowLeft`/`ArrowRight` keyboard stepping, `"1 / N"` live counter badge,
  `imageBox:change` event (`ImageBoxChangeDetail`), and returned
  `{ open, close, next, prev, refresh }` controller (`ImageBoxController`).
- **`VdDock` & `VdDockItem` OolaDock parity** — `itemLayout="auto"`
  (inline on horizontal edges, icon-only stack with automatic `.vd-tooltip-dock`
  tooltips on vertical edges), `brandCorner="consistent"`, `brandSpin` with
  `useDockBrandSpin` composable (`ensureDockBrandSpin`, `settleDockBrandSpin`),
  `activeIconFill`, `tooltip`, `badge`, `href` / `as`, and a `<= 767px`
  horizontal scrollport for overflowing docks.
- **`useThemeBridge` `syncDarkClass` option** — mirrors the resolved scheme
  onto `document.documentElement` class `dark` (including `system` media changes)
  so Tailwind CSS and Nuxt UI stay synchronized with Vanduo's `[data-theme]`.

### Fixed

- **CSS cascade isolation (`@layer vd3`)** — wrapped emitted CSS bundles
  (`vd3.css`, `vd3.min.css`, `vd3-core.css`, `vd3-core.min.css`) in `@layer vd3`
  and scoped column selectors in `css/core/grid.css` to `[class*="vd-col-"]`
  (removing `[class*="col-"]`) so Tailwind CSS (`col-span-*`) and Nuxt UI
  utilities win cleanly without cascade collisions.
- **`useImageBox` accessibility & sizing** — preserves author-supplied
  `aria-label` on triggers instead of overwriting, traps `Tab` / `Shift+Tab`
  inside the open lightbox via `useFocusTrap`, and expands desktop viewer bounds
  to `85vw` × `85vh`.

## 1.8.0 — 2026-10-15

### Added

- **Layout primitive prop parity** — `VdBox` gains `bg`, `round`, `border`;
  `VdStack` gains `align` and any tag via `as`; `VdInline` gains `as`, `align`,
  `justify`, `wrap`; `VdCover`/`VdSwitcher` widen `Gap` to `fib-13|21|34` and
  `VdSwitcher` gains `as`; `VdFrame` gains `21-9` ratio and `as`.
- **UI atom prop parity** — `VdButton` gains `outline`, `block`, `icon` and
  `aria-busy`; `VdBadge` gains `size` and `outlined`; `VdSpinner` gains `xs`/`xl`
  sizes and `variant`; `VdProgress` gains `variant` and `size`.
- **Form types export** — `VdRadioOption`, `VdRadioGroupProps`, `VdSelectOption`,
  `VdSelectProps` re-exported from the package root.
- **Ripple attributes** — `data-vd-ripple-color` (custom wave color),
  `data-vd-ripple-centered` (center on element), touch/mouse deduplication,
  `aria-hidden` on waves, and `prefers-reduced-motion` support.
- **Nunito font** — `@font-face` declarations added (font files bundled separately).

### Fixed

- **Theme runtime** — explicit primary selection via `setPrimary()` now persists
  `"amber"` in light mode and `"black"` in dark mode; `setTheme()` only auto-swaps
  the default primary when the active primary matches the outgoing scheme's default.
  `loadPreference()` validates `primary`, `neutral`, and `font` against the option
  lists. `useThemeBridge` syncs through the shared `useThemePreference()` singleton.
- **System font** — `data-font="system"` now applies the OS system font stack
  instead of falling back to Ubuntu.
- **Shadow utilities** — dark-mode shadows no longer bleed into light mode on
  system theme (`:root:not([data-theme])` removed from the unconditional block);
  `--vd-shadow-primary` follows `--vd-color-primary` via `color-mix`.
- **Neutral gray** — `html[data-neutral="gray"]` uses palette-aware variables
  (`--vd-oc-gray-*` / `--vd-fib-gray-*`) instead of hardcoded Open Color hexes.
- **Theme customizer** — neutral swatch grid uses 6 columns (was 5, wrapping the
  6th swatch onto an orphan row).
- **CSS source maps** — `.map` files are now emitted to `dist/` even when the
  `backdrop-filter` restore transform runs.
- **VdSpinner** — removed the duplicate inner `<VdIcon>` (double spinner);
  renders a single CSS border spinner with a visually-hidden label.
- **VdChip** — removed double `×` in dismiss button (CSS `::before` + `&times;`);
  fixed avatar image sizing (`img.vd-chip-avatar`); added `.vd-chip-outline.vd-chip-danger`
  and `-secondary`; removed static `role="status"`; clickable chips get `role="button"`,
  `tabindex="0"`, and Enter/Space keyboard activation.
- **VdSelect** — removed the duplicate sibling `<span class="vd-visually-hidden">`;
  now a clean single-root `<select>` with working attribute fallthrough.
- **VdSkeleton** — added missing `shape="rect"` branch; added `aria-hidden="true"`;
  no longer emits empty `style=""` when `width` is unset.
- **VdAvatar** — status dot colors now apply on the child `.vd-avatar-status` span
  (was gray/clipped); `:has(.vd-avatar-status)` allows overflow; added `danger`
  variant; `imgError` fallback to initials; `role="img"` when no image rendered.
- **useValidate** — resolves wrapper elements (e.g. `VdInput`'s `.vd-form-group`)
  to the inner `input`/`select`/`textarea` so `data-vd-rules` on a component
  validates seamlessly.
- **forms.css** — `.vd-form-check-sm`/`-lg` now set `--vd-checkbox-size` so the
  `::after` checkmark positions correctly; range input rules scoped to
  `input[type="range"]:not(.vd-slider)` to avoid bleeding onto `VdSlider`.
- **badges.css** — added `.vd-badge-outlined.vd-badge-danger`.
- **buttons.css** — added `.vd-btn-spinner` color rules for `.vd-btn-ghost-warning`,
  `.vd-btn-ghost-info`, and `.vd-btn-ghost-danger`.
- **spinner.css** — added `.vd-spinner-primary`, `.vd-spinner-secondary`,
  `.vd-spinner-danger` variant classes.
- **progress.css** — added `.vd-progress-fill.vd-progress-{variant}` color rules.
- **avatar.css** — added `.vd-avatar-danger` variant alias.
- **useFocusTrap** — filters hidden elements (`[hidden]`, `aria-hidden`,
  `display:none`, `visibility:hidden`); handles Shift+Tab when focus is on the
  container itself or outside the focusable list.
- **useKeyboardNav** — syncs `activeIndex` from `document.activeElement` before
  stepping; skips `:disabled` and `[aria-disabled="true"]` items.
- **Icons comments** — removed references to non-existent `icons-all.css`.

## 1.7.6 — 2026-10-12

### Fixed

- **Sanitized HTML installation** — lazy-loaded responses and caller-supplied
  placeholders are parsed and sanitized in a detached document, then installed
  with `replaceChildren` instead of assigning untrusted markup to `innerHTML`.
  Non-DOM environments fail closed to escaped text.
- **Lazy-load lifecycle** — each `useLazyLoad` instance owns its observers,
  fetch abort controllers and timeouts; unmount now disconnects pending
  observations, aborts in-flight requests and clears timers. Trusted built-in
  skeleton/spinner markup uses a separate detached-DOM installation path.
- **Dependency and audit hardening** — refresh the Vue development dependency
  and lockfile, retain patched transitive dependency floors, and make the
  moderate+ pnpm audit gate use the advisory identifier it actually enforces.
  The remaining reviewed `braces` and `uri-js` findings are development-tool
  only, documented with narrow exceptions and removal criteria.

## 1.7.5 — 2026-10-04

### Added

- `themePersistence: false` bootstrap option disables automatic theme storage reads/writes;
  explicit preference helpers and normal library defaults remain available.
- Customizer fan `select:primary` event separates committed selections from hover previews.
- Optional `VdSeparator` gradient variant follows semantic primary/info colors.

### Fixed

- Dock accent tint reaches the brand and active icon while labels stay neutral.
- Footer columns apply inside the Vue wrapper; copyright spans all columns.
  Explicit dark footers retain light text under either page theme.
- Dismissed target popovers keep closed ARIA when a positioning frame is pending.
- Desktop Navbar links remain exposed to assistive technology; closed mobile menus are inert.
- Closed mobile Navbar menus stay hidden, noninteractive and within their containing bounds.

- Primary/status RGB and dark alpha accents follow built-in palettes, hues and schemes.
- Fibonacci light-theme hover fills use readable foreground colors.
- Open popovers follow scrolling/resizing anchors even without a placement flip.
- TypeScript lint coverage, rendered-color regression checks, missing-import failures,
  full-source coverage thresholds, and artifact size budgets strengthen local/CI checks.
- Clarify public exports, theme APIs, skill inventory and shared-state SSR limitations.
- Document a CI audit exception for the unpatched development-only
  `CVE-2026-93687`; all other moderate+ advisory checks remain enabled.

## 1.7.4 — 2026-09-17

### Fixed

- **Anchor sanitizer** — allowed `<a>` attributes now use the same whitelist as
  other tags. Event handler and `style` attributes are stripped by default.
  SVG `<a href>` stays when `allowSvg` is on, after the same protocol filter.
- **Tooltip** — the trigger stays in normal flow; the tooltip is a separate
  surface with one placement contract, hover/focus/Escape behavior, and
  `aria-describedby`. Unknown `data-tooltip-placement` values, including
  prototype keys, fall back to `top`.
- **Global search overlay** — the palette is client-mounted so SSG hydration
  cannot wipe a query typed into the server-rendered input.
- **Shared foreground tokens** — muted text, syntax colors, and swatch ink
  stay distinguishable in default light/dark themes.

## 1.7.3 — 2026-09-15

### Added

- **`@vanduo-oss/vd3/highlight`** — tree-shakeable minimal syntax highlighter
  for `VdCodeSnippet` (`html` / `css` / `js`+TS / `shell` / `vue` / `json` →
  `vd-tk-*` spans). Opt-in via the existing `highlight` prop; importing
  `VdCodeSnippet` alone does not pull the tokenizer.

### Fixed

- **On-fill contrast for color utilities** — `.vd-bg-primary` / `.vd-bg-accent`
  and status fills (`.vd-bg-success|warning|error|info`) set
  `--vd-text-on-primary` / `--vd-text-on-status` so bright hues no longer need
  hardcoded white ink. Adds `.vd-text-on-primary` / `.vd-text-on-status`
  utilities. Completes the `1.7.2` button/badge on-fill work.

## 1.7.2 — 2026-09-04

### Fixed

- **On-fill contrast** — filled primary and status surfaces use semantic
  `--vd-text-on-primary` / `--vd-text-on-primary-hover` / `--vd-text-on-status`
  instead of hardcoded white. Bright hues (yellow, orange, lime, …) and the
  default indigo rest fill get dark ink; light-theme hover may stay white only
  when the darker stop clears 4.5:1. Dark theme does not flip bright fills
  back to white. Button loading spinners inherit the same on-fill ink. Light
  `.vd-btn-ink` hover stays white-on-black.

### Changed

- OpenSpec: archived shipped `add-global-search` and
  `oola-swatches-dock-accent`; promoted previously folder-moved specs
  (Dock, snippet chrome, ink, auth, data table, Seemore, liquid gradient,
  native-select) into canonical `openspec/specs/`.
- README / SKILL shortened; consumer Node floor (`>=20.19`) vs CI Node 24
  called out; `CONTRIBUTING.md` added.

## 1.7.1 — 2026-09-03

### Fixed

- **Snippet Copy header (mobile)** — at viewports ≤640px, Copy and language
  tabs stay on one `.vd-code-snippet-header` row instead of wrapping Copy onto
  its own row above the tablist.
- **CI audit** — pin transitive `fast-uri` (via stylelint) to `^3.1.6` so
  `pnpm audit --audit-level=moderate` stays green. Dev-only; not shipped.

## 1.7.0 — 2026-08-30

### Added

- **`VdGlobalSearch` + `useGlobalSearch`** — site-wide command palette (Teleport
  overlay modal) with grouped results, keyboard navigation, optional AI opt-in
  toggle + disclaimer slot, and engine-agnostic `GlobalSearchAdapter` injection.
  Shortcut: Cmd/Ctrl+K and `/` (disable on co-mounted `VdDocSearch` via
  `:keyboard-shortcut="false"`). Bind `aiEnabled` to control the AI toggle
  from the parent and read `update:aiEnabled`; every other prop is read once
  on mount. Layering is themable through
  `--vd-global-search-overlay-z-index` / `--vd-global-search-modal-z-index`,
  and the dialog is `inert` while closed so it stays out of the tab order and
  the accessibility tree.
- **`VdThemeCustomizer` swatches variant** — a `variant` prop (`panel` |
  `swatches`, default `panel`). `panel` is the existing slide-in editor,
  untouched. `swatches` swaps it for a hinged primary-only fan: blades pivot
  around the trigger like a hand fan, unfolding along `direction` (`auto` |
  `up` | `down` | `left` | `right`) and shrinking their arc to stay inside the
  viewport. Built for dock and toolbar chrome that has no room for a 320px
  panel. `swatches` restricts the fan to given `PRIMARY_COLORS` keys (all 18
  make for a crowded fan), and `preview` applies a hue on hover and restores
  the opening value if the fan closes uncommitted. The fan reuses the panel's
  overlay contract: Escape, outside pointerdown, `vd:open-customizer`, and the
  same `open` / `close` / `toggle` expose.
- **`VdThemeCustomizer` controlled primary** — binding `primary` switches
  either variant into controlled mode: the component renders from the prop and
  reports changes through `update:primary` instead of writing the
  `useThemePreference()` singleton. Apps that wrap theming in their own store
  (clamping the offered hues, forcing other fields) can now drive the
  customizer without it writing behind their back. Unbound, behavior is
  unchanged.
- **`VdDock` accent tint mode** — a `tintMode` prop (`surface` | `accent`,
  default `surface`). `surface` keeps painting the pill from the tint hue.
  `accent` adds `.vd-dock-tint-accent` so the pill stays constant ink while
  `--vd-dock-tint` remains set for items and the `#brand` slot to consume —
  the treatment chrome wants when it floats over light page content. The
  accent rule out-specifies the surface rule on selector weight alone, so no
  `!important` and no source-order dependency. `tintMode="accent"` without a
  `tint` is a no-op, and an out-of-range value falls back to `surface`.
  `DOCK_TINT_MODES` and `DockTintMode` join the other `DOCK_*` exports.
- **`useTooltips` show delay** — `useTooltips(root, { showDelay })` holds a
  tooltip back until the pointer or focus has rested on the trigger, which
  keeps icon-only dock chrome from flashing labels on pass-through. A
  per-trigger `data-tooltip-delay` overrides the option; `0` shows
  synchronously. A pending show is cancelled on leave, blur, and unmount.
  The composable now also rescans its root through a `MutationObserver`
  (guarded for SSR), so triggers added or relabelled after mount get wired —
  needed because dock chrome moves controls between `#actions` and the item
  strip at the narrow breakpoint. Rescans are idempotent via a `WeakSet`, and
  every listener plus the observer detaches on unmount.

## 1.6.0 — 2026-08-16

### Added

- **`VdCodeSnippet` chrome mode** — when any of `html` / `css` / `js` /
  `shell` / `vue` / `json` is set, the component renders the collapsible
  tabbed “View Code” widget the CSS already described (toggle, tablist,
  panes, raw-source copy). Simple mode (`code` / `language` / `copyable`)
  is unchanged. Optional `highlight(code, language)` injects escaped HTML
  via `v-html`; without it, source is text-interpolated. vd3 does not
  tokenize and does not depend on cbun or highlight.js. Cbun `.vd-tk-*`
  spans map onto `--vd-code-*` inside `.vd-code-snippet`. In both simple
  and chrome modes, Copy lives in the snippet header (top-right), not
  overlaid on the code body.
- **`VdButton` `ink` variant** — `.vd-btn-ink`: transparent fill, a single
  2px outline (not `.vd-btn-ring`). Hover fills black in light and primary
  in dark; the label uses `--vd-text-on-primary`. Existing `outline` /
  `ghost` / ring treatments are unchanged.

### Fixed

- **Snippet Copy header** — Copy stays in `.vd-code-snippet-header` (top-right)
  for simple and chrome modes. Simple mode no longer paints the control over
  the `<pre>`.
- **Button SR children** — a `.vd-visually-hidden` child inside `.vd-btn`
  is taken out of flow so a new-tab hint cannot wrap onto a second line
  and un-center the label.
- **Snippet chrome tabs** — the active tab stays a key that still exists
  when `html` / `css` / `js` / … props change after mount. Tabs get
  `aria-controls` / pane `role="tabpanel"` linkage and Left/Right/Home/End
  navigation, matching `VdTabs`.

## 1.5.0 — 2026-08-15

### Added

- **Oola Dock** — `VdDock` + `VdDockItem` + `useDockOrientation`. Fat Seemore
  glass pill that morphs horizontal ↔ vertical through a square waypoint
  (480ms / 720ms). Slots `#brand`, default items, `#actions`. `position`
  `fixed` (viewport chrome) or `contained` (absolute in a relative parent).
  Dock-own `--vd-dock-radius` (default 1.25rem, up to a full pill) — not the
  theme `RadiusOption` cap of 0.5rem. Optional Open Color `tint`, Seemore
  `glass` step (default 34), `itemLayout` stack/inline, and `placement`
  (`bottom` | `top` | `left` | `right`, default `bottom` — morph pairs
  `bottom` ↔ `left` and `top` ↔ `right`). Opt-in `cycle="edges"` walks
  brand click through `bottom` → `left` → `top` → `right` without changing
  default `toggle()`. When both `v-model:placement` and
  `v-model:orientation` are bound, placement wins if those updates land out
  of order — a stale orientation no longer snaps back to the previous edge.
  Persist is opt-in via
  `getStoragePrefix() + "dock-orient"`. Instance-scoped morph state (not a
  module singleton). Brand is a slot; the package does not bake an oola / ū
  mark. A narrow viewport forces the pair's horizontal edge without
  overwriting that stored preference, and the brand hover style does not
  apply while the control is `aria-disabled`.

## 1.4.0 — 2026-08-14

### Added

- **Auth screens** — headless `VdAuthCard`, `VdLogin`, `VdSignUp`, and
  `VdForgotPassword`. They emit `submit` / `social` and never fetch; parents
  own sessions, CSRF tokens, and OAuth SDKs. Password fields use WHATWG
  autocomplete tokens (`current-password` / `new-password` / `email`) and a
  real reveal button (`aria-pressed`), never `autocomplete="off"`.
- **Form primitives for those screens** — `VdCheckbox` (boolean v-model),
  `VdOtpInput` (paste-to-fill, `autocomplete="one-time-code"`), `VdInput`
  `#prefix` / `#suffix` slots plus `revealPassword`, `VdCard` `glass`.
- **Data table** — `useTableState` (search → sort → page, or `manual` for
  server-sliced rows) and `VdDataTable` (sortable `aria-sort` headers, cell
  slots, selection, sticky header, skeleton loading, `VdEmptyState`, composed
  `VdPagination`). Presentational `VdTable` is unchanged.

## 1.3.0 — 2026-08-12

### Added

- **Seemore Glass** — Fibonacci strength-step frosted material system.
  Canonical modifiers `.vd-glass-{1,2,3,5,8,13,21,34,55,89}` bundle blur, tint,
  border, saturate, grain, and elevation so thickness reads as one coherent
  step. Steps 34/55/89 extend toward a ~100 marketing ceiling (89 extreme;
  next fib 144 omitted). Blur rises only modestly past the 20px GPU soft-cap;
  tint / edge / saturate / grain / elevation carry most of the extra weight.
  Prefer 1–21 for UI chrome. Base `.vd-glass` / `.vd-glass-md` map to step 5.
  Legacy `.vd-glass-sm|lg|xl` remain as aliases for steps 3 / 8 / 13. New
  `.vd-glass-adaptive` applies a theme-aware tint wash on top of any step.
  Scroll-activated glass and navbar glass no longer transition
  `backdrop-filter` (proxy opacity / fill / border only). Navbar scrolled
  frost clamps to the step-21 soft-cap (20px). Reduced transparency /
  contrast / motion preferences are baked into the shared glass rules.
  `VdModal` `glass` uses a light frosted panel (step-13 defaults) over a soft
  wash backdrop — not opaque dark chrome.
- **Decorative Surfaces** — Layer 5 `.vd-surface` with variants
  `mesh`, `stripe`, `noise`, `aurora`, `dots`, `grid` and Fibonacci intensity
  modifiers `.vd-surface-{3,5,8}` for reusable hero / marketing backdrops
  (especially under Seemore Glass).
- **Floating navbar** — opt-in `.vd-navbar-float` (and `VdNavbar` `float`
  prop) insets fixed/sticky top bars with responsive Fibonacci spacing and a
  large capsule radius. Default navbar stays edge-to-edge. Glass chrome uses a
  light frosted wash + inset specular highlight inspired by Avaz Bokiev’s
  MIT CodePen “Apple Liquid Glass UI (2025)”
  (https://codepen.io/samarkandiy/pen/MYwQwZZ); still no
  `backdrop-filter` animation; reduced-transparency hardens to solid.
  Scrolled frost keeps a translucent **white** wash in light _and_ dark
  (near-transparent in dark — no grey fog / `--vd-glass-bg-dark`). Float
  capsules optically center brand/content (`padding-top`/`padding-bottom`
  tweak + brand `line-height: 1` / zero bottom margin). Dist CSS restore
  keeps unprefixed `backdrop-filter` (LightningCSS otherwise emits only
  `-webkit-`, which Chromium ignores — that was the dark grey-fog glitch).

## 1.2.3 — 2026-08-12

### Added

- Optional **`storagePrefix`** on `app.use(VanduoVue, { storagePrefix })` and
  `setStoragePrefix` / `getStoragePrefix` so multi-app same-origin hosts can
  isolate theme preference `localStorage` keys. Default remains `vanduo-*`
  (back-compat); no automatic migration between prefixes.

## 1.2.2 — 2026-08-09

### Added

- **Liquid Gradient** effect: vanilla WebGL interactive atmosphere bound to
  primary / neutral / background theme tokens, with `--vd-liquid-*`
  customization knobs. Opt-in via `.vd-liquid-gradient` +
  `useLiquidGradient(root)` / `createLiquidGradient(canvas)`. Inspired by
  Cameron Knight’s MIT CodePen (vanilla reimplementation; no Three.js).

### Fixed

- Native `<select>` (and custom-select button) **chevron no longer tiles**
  when a consumer overrides fill with the `background` shorthand. Focus /
  disabled / dark theme rules that swap the caret `background-image` now
  also re-declare `background-repeat`, `background-position`, and
  `background-size`. Prefer `background-color` (or explicit longhands) when
  tinting selects so other background layers stay intact.

## 1.2.1 — 2026-08-02

### Added

- `VdModal` gains an opt-in **`glass`** prop that applies the existing
  `.vd-modal-glass` / `.vd-modal-glass-backdrop` classes (same idea as
  `VdFab`’s `glass`). CSS was already shipped; the prop wires it for Vue
  consumers. Fallthrough attrs bind on the dialog root (`inheritAttrs: false`)
  so glass token overrides on `<VdModal>` land correctly through Teleport.
- Opt-in **stepper scroll-reveal**: containers with `.vd-stepper-animated` get
  a staggered IntersectionObserver reveal (mirrors timeline). `useStepper`
  accepts optional `UseStepperOptions` (`staggerMs`, `maxStaggerIndex`);
  prefers-reduced-motion and missing `IntersectionObserver` reveal immediately.

### Fixed

- Outline, ghost, and plain buttons with `.is-loading` now keep a **visible
  spinner**. `.is-loading` blanks the label with `color: transparent`, and the
  legacy `::after` spinner (and `.vd-btn-spinner`) used `currentColor`, so
  transparent-fill treatments painted an invisible spinner. Solid variants
  already pinned white/black; outline/ghost/plain now pin their accent colours
  the same way.
- **Spotlight** cutout is a body-level `.vd-spotlight-highlight` instead of a
  9999px box-shadow on the target. Transformed ancestors (e.g. cards with
  `translateZ(0)`) no longer trap the dimming shadow so later siblings stay
  undimmed; geometry animates between steps.
- **Morph** no longer reverse-animates (“bounce”) at end-of-swap: a short
  `.is-morph-settling` freeze + cooldown blocks re-entrant clicks; default
  duration/easing are snappier (no springy overshoot). Same settle path for
  `useMorphBadges`.
- **Vertical button groups** (`.vd-btn-group.vd-btn-group-vertical`) no longer
  inherit horizontal edge-sharing margins/radii — jagged left edges and
  squeezed label wrap are gone; labels stay `nowrap` and the stack sizes to
  the widest button.
- **Transfer** move buttons use Phosphor carets via `VdIcon`, match icon-button
  sizing, and gain clearer hover/focus-visible styles.
- **Collections** flush inside a card body clip to the card’s inner radius so
  item hover backgrounds do not square off past rounded corners.
- Stepper connector `::after` is `pointer-events: none` so decorative lines
  never steal clicks from steps.

## 1.2.0 — 2026-07-31

### Added

- Buttons gain an opt-in **ring modifier** (`.vd-btn-ring`, or `:ring="true"` on
  `VdButton`) — a concentric outer stroke separated from the button by a
  transparent gap, for marking one action as the primary one on a screen that
  already uses solid buttons throughout. It layers onto any existing variant,
  size and state rather than being a variant of its own, and because the gap is
  real transparency it reads correctly on cards, glass and imagery. Tunable
  through five `--vd-btn-ring-*` custom properties. The ring is suppressed
  inside `.vd-btn-group`, where buttons deliberately share edges. Additive and
  backward-compatible — no button without the modifier renders differently —
  which is why the release is a minor (`1.1.x → 1.2.0`).

## 1.1.0 — 2026-07-24

### Added

- `VdModal` gains an **`xl` size** (`size="xl"`) — the 987px / fib-16 width that
  already existed as the `--vd-modal-width-xl` token is now reachable through the
  component, joining `sm` / `md` / `lg`. Additive and backward-compatible;
  `size="xl"` maps to the `vd-modal-panel-xl` panel class. This additive feature
  is why the release is a minor (`1.0.x → 1.1.0`).

### Fixed

- Accessibility / lifecycle hardening (`vd3-a11y-lifecycle`), non-breaking:
  - `VdModal` now traps Tab focus within the panel (via `useFocusTrap`),
    restores focus to the opener on close, and no longer leaks its global
    Escape handler when unmounted while open.
  - `VdOffcanvas` now presents as a modal dialog (`role="dialog"`,
    `aria-modal`, focus trap) and resets the `document.body` scroll lock on
    unmount, so unmounting while open can no longer leave the page locked.
  - `VdTabs` now follows the WAI-ARIA tabs pattern: roving tabindex,
    ArrowLeft/Right/Home/End keyboard navigation moving selection and focus,
    per-tab `id`/`aria-controls`, a `role="tabpanel"` panel with
    `aria-labelledby`, and `role="tablist"` on the tab list.
  - `VdCustomSelect` now exposes `aria-controls` + `aria-activedescendant`
    (with stable option ids) and no longer emits a dangling `aria-labelledby`.
  - `VdRating` is now a valid radiogroup: exactly one `aria-checked` star, a
    roving tabindex, and DOM focus that follows the arrow keys.
  - `useTimepicker` is now keyboard-operable (Arrow keys move a roving
    highlight with `aria-activedescendant`; Enter selects; Escape closes).
  - `useKeyboardNav` now attaches its keydown listener on mount and removes it
    on unmount (previously a no-op-prone, never-cleaned-up listener).
- Sanitizer and composable hardening (`vd3-sanitize-coverage`), non-breaking:
  - `sanitizeHtml` now keeps allow-listed SVG under `allowSvg`: the tag/attr
    allowlist is matched case-insensitively, fixing a dead branch that stripped
    every `<svg>` to text (an HTML-mode `DOMParser` lowercases SVG node names).
  - `sanitizeHtml`'s `allowStyle` now applies a minimal CSS blocklist scrub
    (dropping `style` values containing `url(`, `expression(`, or
    `position: fixed|sticky`) instead of passing the raw value through verbatim.
  - `useClickOutside` now attaches on mount when `enabled` is already true
    (previously it reacted only to a false→true transition, contradicting its
    JSDoc).
  - `useStepper` no longer dispatches a spurious `stepper:change` on mount for
    the initial (unchanged) step (`current === previous`). **Behavior change:** a
    consumer that relied on the mount-time event should read the initial step
    directly (or in `onMounted`) instead.
  - Added the missing `.vd-validate-error` selector that styles the message
    `useValidate` injects beneath an invalid field.

### Changed

- Housekeeping (`vd3-token-ci-hygiene`), non-breaking:
  - Removed dead `btn btn-sm btn-outline` classes from `VdThemeCustomizer`'s
    Reset button (it is already styled by `.customizer-reset`).
  - Softened the `dist/tokens.json` `$description` so it no longer implies it is
    the complete `--vd-*` set (non-color props ship only from
    `css/core/tokens.css`).

## 1.0.0 — 2026-07-13

First public release of `@vanduo-oss/vd3` — the standalone Vue 3 line of Vanduo
UI (one package ships its own DTCG tokens, CSS tree, and typed `Vd*`
components/composables; sole peer `vue >=3.3`, no pinia, no IIFE runtime). The
bullets below roll up the development history that makes up 1.0.0 (scaffold →
token/CSS foundation → pure-Vue carryover → composable rewrites → new
components/composables → hardening). Publish prep (`vd3-publish-prep`) added
`publishConfig.access: "public"`, a build-before-publish `release`/`prepack`
flow, a consumer-friendly `engines.node` floor, and dropped the never-fetched
legacy Phosphor SVG webfont from the tarball.

- Hardening (`vd3-hardening`): `useTabs` now accepts the framework's dual
  selectors (`.vd-tabs, [data-tabs]` / `.vd-tab-link, [data-tab]`) for markup
  parity (non-breaking superset); `VdThemeSwitcher` returns focus to its toggle
  on Escape and moves focus into the menu on open (a11y); `useDocSearch` yields a
  sensible excerpt for title/category/keyword-only matches; and the glass noise
  effect's inline-SVG `filter="url(#n)"` fragment no longer gets rebased to a
  bogus `effects/%23n` path by lightningcss in the minified bundle (regression
  guarded in `tests/generated-css.spec.ts`).
- New components + composables (`vd3-new-components`): seven new SFCs land —
  `VdBreadcrumb`, `VdFooter`, `VdFab` (with speed-dial), `VdNavbar` (ported
  from `framework/js/navbar.js`: burger + overlay + body-lock + resize/Escape/
  outside close, wired to `useNavbarGlassScroll` for glass/transparent
  variants), `VdThemeSwitcher` (menu + cycle modes) and `VdThemeCustomizer`
  (de-pinia'd onto the vd3 theme layer, `show-palette` prop, `vd:open-customizer`
  window event) — both share the new `useThemePreference` singleton, and
  `VdDocSearch` (combobox/listbox over the new
  `useDocSearch` composable). Five composables are added: `useThemePreference`
  (module-scope reactive theme-preference singleton — the de-pinia'd replacement
  for vd2's theme store and the shared source of truth behind both theme
  controls, with `setTheme`/`setPalette`/`setPrimary`/`setNeutral`/`setRadius`/
  `setFont`/`reset` and a refcounted `prefers-color-scheme` listener),
  `useClickOutside`
  (promoted from vd2, signature intact), `useDocSearch`, `useLazyLoad`
  (IntersectionObserver reveal + `loadSection` with `sanitizeHtml` injection and
  https/relative URL guard), and `useGrid` + `setGridSystem` (per-container
  standard/fibonacci mode with `grid:modechange`, plus a document-level
  `data-grid="fibonacci"` default backed by new `css/core/grid.css` rules that
  apply the Fibonacci templates to `.vd-row`s outside an explicit
  `.vd-grid-standard` container, closest-container-wins). **BEHAVIOR CHANGE**:
  `VdTree`'s `cascade` prop now genuinely defaults to `true` via `withDefaults`
  (the prior type-only `defineProps` + `props.cascade ?? true` never engaged, so
  parent→child check cascade silently never fired); mounting `VdTree` without
  the prop now cascades a parent check to its descendants — pass
  `:cascade="false"` to opt out.
- Rewritten composables + `VdMenu` un-defer (`vd3-rewrites`): the twelve
  delegating/DOM-scan composables deferred at carryover are restored as pure
  Vue rewrites (no `window.Vanduo*`, no framework IIFE) — `useRipple`,
  `useSearch`, `useExpandingCards`, `useValidate`, `useTimeline`, `usePopover`,
  `useFlow`, `useTabs`, `useSpotlight`, `useDropdown`, `useImageBox`,
  `useDraggable` — and `VdMenu` (built on the rewritten `useDropdown`) ships.
  Each preserves the old `useX(root: Ref<HTMLElement | null>)` shim signature
  (call sites port unchanged) while additively returning an optional controller
  and, where relevant, accepting an `options` argument; controllers expose a
  `refresh()` idiom for re-scanning DOM added after mount (idempotent across
  `v-for` re-renders). **Behavior notes**: overlays/instances now tear down
  per-instance (no `destroyAll()` nuking sibling instances) and dismissal
  handlers only emit `*:hide` for panels actually open; `useSearch` returns the
  module-scope `SearchRegistry` (register/unregister/list/query) and is callable
  from app-level code outside component setup.
- Vue surface carryover (`vd3-carryover`): the pure-Vue surface of the old
  `@vanduo-oss/vue` package lands 1:1 — 37 SFC components (all except
  `VdMenu`, deferred to `vd3-rewrites` with the 12 delegating/DOM-scan
  composables), the 7 layout primitives, 19 composables (incl. the theme
  layer and `useToast`), `sanitizeHtml`, the `StatusVariant`/`TreeNode`
  types, and the `VanduoVue` plugin. Token data now ships inlined in the lib
  bundle via a generated `src/theme/generated/tokens.data.ts` (same export
  surface as the old `@vanduo-oss/core`: `DEFAULTS`, `PALETTE_OPTIONS`,
  `PRIMARY_COLORS`, `NEUTRAL_COLORS`, `RADIUS_OPTIONS`, `FONT_OPTIONS`,
  `THEME_MODES`, `tokens` + types, re-exported from the package root);
  `dist/tokens.js` + `dist/tokens.d.ts` are **dropped** (`./tokens.json`
  stays). **BREAKING** vs old `@vanduo-oss/vue`: `loadVanduoRuntime` is
  removed (no IIFE runtime, no `window.Vanduo*`), and `useToast` is a
  pinia-free module singleton — identical documented API (`useToastStore`,
  `useToast`, flexible `show()`, typed helpers, reactive `queue`) but the
  pinia meta-API (`$patch`/`$subscribe`/devtools) is gone and pinia is no
  longer a peer. New `check:classes` gate proves every rendered `vd-*`
  class has a selector in `dist/vd3.min.css`.
- Token + CSS foundation (`vd3-token-css-foundation`): vd3 becomes fully
  standalone. DTCG token sources absorbed from the old core repo
  (`tokens/`) with a zero-dependency generator emitting the generated color
  partials (`css/core/generated/`), the typed token-data module
  (`dist/tokens.{js,d.ts}` — same export surface as `@vanduo-oss/core`) and
  `dist/tokens.json`; authored CSS tree absorbed from the old framework
  repo (`css/`, entry `vd3.css`) bundled via lightningcss into
  `dist/vd3(.min).css` and the no-icons `dist/vd3-core(.min).css`; fonts
  and Phosphor icons (regular + fill only) ship in `dist/`. The `./css`,
  `./css/core` and `./tokens.json` exports now resolve.
- Repo scaffold (`init-vd3-scaffold`): package metadata and exports map,
  hardened `.npmrc`, TypeScript/ESLint/Prettier/Stylelint/Vitest tooling,
  SHA-pinned CI workflow, MIT license, stub `src/index.ts` exporting
  `VD3_VERSION`, and a smoke spec. No tokens, CSS, or components yet.
