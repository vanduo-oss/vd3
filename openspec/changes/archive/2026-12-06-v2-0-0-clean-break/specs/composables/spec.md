## REMOVED Requirements

### Requirement: use-expanding-cards-rewrite

**Reason**: Replaced in v2.0.0 by the clean-room first-party `useFlexDeck` composable and `<VdFlexDeck>` component.
**Migration**: Replace `useExpandingCards` with `useFlexDeck` and `.vd-expanding-cards` with `.vd-flex-deck`.

### Requirement: liquid-gradient-composable

**Reason**: Replaced in v2.0.0 by the clean-room first-party `useWaterField` and `createWaterField`.
**Migration**: Replace `useLiquidGradient` / `createLiquidGradient` with `useWaterField` / `createWaterField` and `.vd-liquid-gradient` with `.vd-water-field`.

## MODIFIED Requirements

### Requirement: pure-rewrite-surface

The package root MUST export the rewritten composables — `useDropdown`, `useDraggable`, `useImageBox`, `useRipple`, `useSpotlight`, `useTimeline`, `useFlexDeck`, `useFlow`, `useTabs`, `useValidate`, `useSearch`, `usePopover` — each preserving `useX(root: Ref<HTMLElement | null>)` compatibility, SSR safety, and per-instance teardown with zero `window.Vanduo*` globals.

#### Scenario: rewritten composables are exported

- **GIVEN** the built package
- **WHEN** the root module's named exports are enumerated
- **THEN** all 12 rewritten composables (with `useFlexDeck` replacing the legacy rewrite) are present

#### Scenario: shim call sites compile unchanged

- **GIVEN** old code calling `useDropdown(root)` with `root: Ref<HTMLElement | null>` and discarding the result
- **WHEN** it is compiled against the vd3 types
- **THEN** it typechecks and behaves without modification

#### Scenario: no framework globals or delegation

- **GIVEN** the `src/` tree
- **WHEN** it is searched for `window.Vanduo`, `Vanduo*` global casts, or `@vanduo-oss/framework` imports
- **THEN** no match exists

#### Scenario: per-instance teardown does not affect siblings

- **GIVEN** two mounted harnesses each wiring its own root with the same composable
- **WHEN** one harness unmounts
- **THEN** the other harness's wiring keeps working

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

All browser access MUST occur inside lifecycle hooks or behind client guards (SSR-safe under vite-ssg), and teardown MUST remove only the calling instance's listeners, observers, and generated DOM.

### Requirement: use-flow-rewrite

`useFlow` MUST drive `.vd-flow` / `.vd-carousel` elements with slide transforms or `.vd-flow-fade`, looping (`data-vd-loop`), ARIA carousel/slide roles, `aria-live="polite"` announcements, auto-injected SVG chevrons when prev/next controls lack children, optional Pause/Play autoplay toggle, pointer/touch swipe (`50px` threshold), and keyboard ArrowLeft/ArrowRight navigation.

#### Scenario: navigation updates slides, indicators, and ARIA

- **GIVEN** a three-slide flow with indicators
- **WHEN** `next` is triggered from slide 0
- **THEN** slide 1 is active, indicator 1 has `is-active` + `aria-selected="true"`, other slides have `aria-hidden="true"`, and `flow:change` fires with `{ current: 1, previous: 0, total: 3 }`

#### Scenario: swipe past the threshold advances

- **GIVEN** a mounted flow
- **WHEN** a pointer drag of more than 50 px leftward completes
- **THEN** the carousel advances one slide and `is-dragging` was applied during the drag

#### Scenario: autoplay pauses on hover

- **GIVEN** a flow with `data-vd-autoplay` and `data-vd-interval="100"`
- **WHEN** the pointer enters or focus moves inside
- **THEN** no further slide changes occur until leave/blur

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`useFlow` MUST drive `.vd-flow` / `.vd-carousel` elements with looping, ARIA roles, `aria-live="polite"`, auto SVG chevrons, Pause/Play toggle, pointer/touch swipe, keyboard ArrowLeft/ArrowRight, and `{ goTo, next, prev }` controller return. Teardown MUST stop autoplay and remove all listeners.

## ADDED Requirements

### Requirement: use-flex-deck

The package root MUST export `useFlexDeck(root: Ref<HTMLElement | null>)`, scanning `.vd-flex-deck` containers (skipping `[data-vd-flex-deck="manual"]`) and wiring `.vd-flex-deck-item` click and keyboard (`Enter`, `Space`, `ArrowLeft`/`ArrowRight`, `ArrowUp`/`ArrowDown`, `Home`, `End`) activation with `role="button"` and `aria-pressed`.

#### Scenario: click activates one deck item

- **GIVEN** a `.vd-flex-deck` with three `.vd-flex-deck-item` children
- **WHEN** the third item is clicked
- **THEN** only the third item has `.is-active` and `aria-pressed="true"`

### Requirement: use-water-field

The package root MUST export `useWaterField(root: Ref<HTMLElement | null>, options?: UseWaterFieldOptions)` and `createWaterField`, driving `.vd-water-field` hosts with golden-angle harmonic WebGL rendering, graceful fallback when WebGL is unavailable, `prefers-reduced-motion` static frame support, and full teardown on unmount.

#### Scenario: graceful WebGL absence and unmount teardown

- **GIVEN** a `.vd-water-field` host where WebGL context creation returns `null`
- **WHEN** `useWaterField` mounts and unmounts
- **THEN** `createWaterField` returns `null`, `useWaterField` does not throw, and listeners/observers are removed on unmount

### Requirement: use-slider

The package root MUST export `useSlider(root: Ref<HTMLElement | null>)` and `syncSliderElement(el: HTMLInputElement)` to keep `--vd-slider-progress` synchronized on `input[type="range"].vd-slider` elements on mount, `input`, `change`, and `refresh()`, cleaning up listeners on unmount.

#### Scenario: progress variable syncs with range value

- **GIVEN** a mounted `useSlider` root with an `input[type="range"].vd-slider` at value `70`
- **WHEN** mounted and updated to `40`
- **THEN** `--vd-slider-progress` updates from `70%` to `40%`

### Requirement: use-icon-pack

The package root MUST export `useIconPack()` alongside `BUILTIN_ICON_PACK`, `getIconPackOptions`, `setIconPackOptions`, `getDefaultIconPack`, `setDefaultIconPack`, `setIconPack`, `resetIconPack`, and `resolveIcon` for reactive SSR-safe icon pack switching.

#### Scenario: icon pack switches reactively

- **GIVEN** a registered pack option
- **WHEN** `setIconPack` and `resetIconPack` are called
- **THEN** `useIconPack().activeIconPack` updates and resets cleanly

### Requirement: use-global-search-module

The package root MUST export `useGlobalSearch` for global command-palette search state, debounce, keyboard focus navigation, and optional adapter injection.

#### Scenario: useGlobalSearch filters items and cleans up

- **GIVEN** `useGlobalSearch` initialized with searchable entries
- **WHEN** a query is set
- **THEN** matching results update reactively and dispose cleanly on unmount

### Requirement: upgraded-stepper-datepicker-timepicker-composables

`useStepper` MUST support directional `circle -> rail -> circle` progression with automatic number-to-check icon swapping on completion and reversible rewind; `useDatepicker` MUST support `« [ ‹ ] Month Year [ › ] »` header drill-up, range mode (`DateRangeValue`), and `Today`/`Clear` footers; `useTimepicker` MUST support `columns` and `list` modes, `12h`/`24h` formatting, and `Now`/`Clear` footers.

#### Scenario: upgraded composables preserve DOM parity

- **GIVEN** mounted `useStepper`, `useDatepicker`, and `useTimepicker` harnesses
- **WHEN** step advance/rewind, date range selection, and time slot picking are exercised
- **THEN** ARIA attributes, completion states, and formatted values update cleanly
