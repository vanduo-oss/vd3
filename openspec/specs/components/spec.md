# components Specification

## Purpose
The 85 exported Vue components: carryover SFCs, layout primitives, motion transitions (`VdTransition`, `VdExpandTransition`), later additions (dock, auth, snippet chrome, global search, image galleries, stepper, datepicker, timepicker, flex deck, golden sections/bento), and the v2 AI chat family (`VdChat*`, `VdMarkdown`).

## Requirements

### Requirement: carried-component-surface

The package root MUST export the 38 carried SFC components.

#### Scenario: barrel exports the carried surface

- **GIVEN** the built package
- **WHEN** the root module's named exports are enumerated
- **THEN** all 45 carried SFC exports (including `VdMenu`) are present and
  `loadVanduoRuntime` is absent

#### Scenario: rendered markup matches the donor contract

- **GIVEN** a carried component mounted with representative props (e.g.
  `VdButton` with `variant="danger"` and `size="lg"`)
- **WHEN** the rendered DOM is inspected
- **THEN** the root element carries the same `vd-*` classes the old
  `@vanduo-oss/vue` component rendered for those props

#### Scenario: no framework globals in component code

- **GIVEN** the carried `src/components/**` sources
- **WHEN** they are searched for `window.Vanduo` or `Vanduo*` global casts
- **THEN** no match exists

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The package root MUST export the 38 carried SFC components (`VdAccordion`,
`VdAlert`, `VdAvatar`, `VdBadge`, `VdButton`, `VdButtonGroup`, `VdCard`,
`VdCheckboxGroup`, `VdChip`, `VdCodeSnippet`, `VdCollection`,
`VdCustomSelect`, `VdFlow`, `VdIcon`, `VdInput`, `VdMenu`, `VdModal`,
`VdOffcanvas`, `VdPagination`, `VdPreloader`, `VdProgress`,
`VdRadioGroup`, `VdRating`, `VdSelect`, `VdSeparator`, `VdSidenav`,
`VdSkeleton`, `VdSlider`, `VdSpinner`, `VdSwitch`, `VdTable`, `VdTabs`,
`VdToast`, `VdToastContainer`, `VdTooltip`, `VdTransfer`, `VdTree`,
`VdTreeNode`) and the 7 layout primitives (`VdBox`, `VdCenter`, `VdCover`,
`VdFrame`, `VdInline`, `VdStack`, `VdSwitcher`), carried from the old
`@vanduo-oss/vue` package with identical props, emits, slots, and rendered
`vd-*` markup. `VdMenu` — deferred by `vd3-carryover` because it imported
the delegating `useDropdown` — is un-deferred by this change: it carries
byte-faithful from the donor except that its `useDropdown` import resolves
to the pure vd3 rewrite. The shared `StatusVariant` type (`danger`
canonical) and the `TreeNode` type SHALL be re-exported from the root.

### Requirement: toast-stack-components

`VdToastContainer` MUST render the toast singleton's queue: one
`.vd-toast-container` element per position that currently has toasts
(teleported to `body`, `role="status"`, `aria-live="polite"`), each
containing a `VdToast` per queued entry, and dismissal events SHALL remove
the entry from the shared queue.

#### Scenario: queued toasts render grouped by position

- **GIVEN** a mounted `VdToastContainer` and two toasts shown at
  `top-right` and one at `bottom-center`
- **WHEN** the DOM is inspected
- **THEN** exactly two positioned `.vd-toast-container` groups exist with
  the matching `vd-toast-container-<position>` classes and toast counts

#### Scenario: dismissal empties the group

- **GIVEN** a rendered toast
- **WHEN** its dismiss event fires
- **THEN** the entry leaves the queue and its position group disappears when
  empty

### Requirement: component-mount-specs

Every SFC exported from the package root MUST have a vitest mount spec (jsdom
+ @vue/test-utils) asserting at minimum: the rendered root `vd-*` class, a
representative prop→class mapping, that declared emits fire, and — for
components that model a value — the `v-model` round-trip.

#### Scenario: every exported component is covered

- **GIVEN** the list of SFC exports in `src/index.ts`
- **WHEN** `pnpm test` runs
- **THEN** each export has at least one passing mount spec exercising
  classes, props, and emits (and `v-model` where applicable)

### Requirement: class-coverage-gate

The repo MUST carry `scripts/check-class-coverage.mjs` (from the old vue
repo, 136 lines) with its default stylesheet repointed at `dist/vd3.min.css`,
exposed as the `check:classes` script, appended to the `build` chain, and
run in CI. The gate SHALL fail (non-zero exit) when any static `vd-*` class a
component renders lacks an exact selector in the bundle, or when a dynamic
`vd-*` prefix has no selector starting with it.

#### Scenario: coverage gate passes on the carried surface

- **GIVEN** a completed `pnpm build`
- **WHEN** `pnpm check:classes` runs
- **THEN** it exits 0, reporting every static and dynamic `vd-*` class
  rendered by `src/components/**` as covered by `dist/vd3.min.css`

#### Scenario: drift is caught

- **GIVEN** a component rendering a `vd-*` class with no selector in
  `dist/vd3.min.css`
- **WHEN** `pnpm check:classes` runs
- **THEN** it exits non-zero and names the missing class and the offending
  component file

### Requirement: vd-menu-component

`VdMenu` MUST render the donor contract from the old vue repo (68-line
SFC).

#### Scenario: donor markup renders

- **GIVEN** `VdMenu` mounted with `label="File"` and three items including
  one divider and one disabled item
- **WHEN** the DOM is inspected
- **THEN** the toggle shows "File" with `aria-haspopup="menu"`, the menu
  has `role="menu"`, the divider renders `role="separator"`, and the
  disabled item has `is-disabled` + `aria-disabled="true"`

#### Scenario: selection emits the value

- **GIVEN** an open `VdMenu` with an item `{ label: "Copy", value: "c" }`
- **WHEN** the item is clicked
- **THEN** exactly one `select` emit with payload `"c"` occurs and the
  menu closes

#### Scenario: disabled items do not emit

- **GIVEN** an open `VdMenu` with a disabled item
- **WHEN** the disabled item is clicked
- **THEN** no `select` emit occurs

#### Scenario: dropdown behavior is delegated

- **GIVEN** a mounted `VdMenu`
- **WHEN** the toggle is clicked and Escape is then pressed
- **THEN** the menu opens with `is-open` and closes again — behavior
  provided by `useDropdown`, with no duplicated open/close logic in the
  SFC

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`VdMenu` MUST render the donor contract from the old vue repo (68-line
SFC): a `.vd-dropdown` root containing a
`button.vd-btn.vd-btn-secondary.vd-dropdown-toggle` with
`aria-haspopup="menu"` showing the `label` prop, and a
`.vd-dropdown-menu[role="menu"]` (gaining `.vd-dropdown-menu-end` when
`align="end"`) rendering `items` — divider entries as
`.vd-dropdown-divider[role="separator"]`, others as
`a.vd-dropdown-item[role="menuitem"]` with `is-disabled` class and
`aria-disabled` for disabled items. Selecting a non-disabled,
non-divider item SHALL emit `select` with `item.value ?? item.label`,
preventing default navigation when the item has no `href`. Open/close,
outside-click, keyboard navigation, and typeahead behavior MUST come from
the rewritten `useDropdown` wired on the root — the component SHALL NOT
duplicate that logic.

### Requirement: vd-breadcrumb-component

`VdBreadcrumb` MUST be a markup-only component honoring the
`css/components/breadcrumbs.css` contract: a `nav` (default
`aria-label="Breadcrumb"`) wrapping `ol.vd-breadcrumb` whose
`li.vd-breadcrumb-item` entries come from an `items` prop
(`{ label, href?, current? }[]`) or a default slot. Link items render an
`a.vd-breadcrumb-link`; the current item (explicit `current: true` or the
last item by default) renders with `.vd-breadcrumb-current` and
`aria-current="page"` and no link.

#### Scenario: items render with a current page

- **GIVEN** `VdBreadcrumb` with three items, the last without `href`
- **WHEN** the DOM is inspected
- **THEN** the first two are `.vd-breadcrumb-item` links and the last has
  `.vd-breadcrumb-current` with `aria-current="page"` and renders no
  anchor

#### Scenario: separator and size map to classes

- **GIVEN** `separator="chevron"` and `size="sm"`
- **WHEN** the list element is inspected
- **THEN** it carries `vd-breadcrumb-separator-chevron` and
  `vd-breadcrumb-sm`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

A `separator` prop (`slash` default,
`chevron`, `arrow`, `dot`, `pipe`) SHALL map to
`vd-breadcrumb-separator-<value>` and a `size` prop (`sm`/`lg`) to
`vd-breadcrumb-sm`/`-lg` on the list. The component MUST NOT install any
listeners.

### Requirement: vd-footer-component

`VdFooter` MUST be a markup-only component honoring the
`css/components/footer.css` contract: a `footer.vd-footer` with an inner
`.vd-footer-container`, a `columns` prop (`2`/`3`/`4` →
`vd-footer-2col`/`-3col`/`-4col`), `dark` (→ `vd-footer-dark`) and `size`
(`sm`/`lg` → `vd-footer-sm`/`-lg`) modifiers, a default slot for
`.vd-footer-section` content, and an optional `copyright` slot rendering
inside `.vd-footer-copyright`. The component MUST NOT install any
listeners.

#### Scenario: modifiers map to classes

- **GIVEN** `VdFooter` with `columns=3`, `dark`, and `size="lg"`
- **WHEN** the root is inspected
- **THEN** it carries `vd-footer`, `vd-footer-3col`, `vd-footer-dark`,
  and `vd-footer-lg`

#### Scenario: copyright slot renders in place

- **GIVEN** a `copyright` slot with text
- **WHEN** the DOM is inspected
- **THEN** the text renders inside `.vd-footer-copyright` after the
  container content

### Requirement: vd-fab-component

`VdFab` MUST honor the `css/components/fab.css` contract.

#### Scenario: props map to classes

- **GIVEN** `VdFab` with `size="lg"`, `variant="danger"`, and
  `position="bottom-left"`
- **WHEN** the root is inspected
- **THEN** it carries `vd-fab`, `vd-fab-lg`, `vd-fab-danger`,
  `vd-fab-fixed`, and `vd-fab-bottom-left`

#### Scenario: speed-dial opens and closes

- **GIVEN** a `VdFab` with two action buttons in the `actions` slot
- **WHEN** the trigger is clicked, then Escape is pressed
- **THEN** the `.vd-fab-menu` root gains `is-open` with
  `aria-expanded="true"`, and both revert on Escape

#### Scenario: outside click closes the dial

- **GIVEN** an open speed-dial
- **WHEN** a pointerdown lands outside the menu root
- **THEN** `is-open` is removed

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`VdFab` MUST honor the `css/components/fab.css` contract: a
`button.vd-fab` (default slot for the icon; `aria-label` required via
prop when the content is icon-only) with `size` (`sm`/`lg`), `variant`
(`secondary`/`success`/`danger`; `danger` canonical with `error` accepted
as alias per the package's `StatusVariant` vocabulary), `glass`,
`extended`, and `position` (`bottom-right` default rendering
`vd-fab-fixed`; `bottom-left`, `top-right`, `top-left`, `center`;
`static` renders no positioning class) mapping to the corresponding
`vd-fab-*` classes, and a `click` emit. When `actions` slot content is
provided the component SHALL render the `.vd-fab-menu` speed-dial
arrangement: the trigger toggles `is-open` on the menu root and mirrors
it with `aria-expanded`, `.vd-fab-actions` wraps the slot, and Escape or
an outside pointerdown (via `useClickOutside`) closes the menu.

### Requirement: vd-navbar-component

`VdNavbar` MUST reproduce the `framework/js/components/navbar.js`
(305 lines) behavior around slot-driven markup: a `nav.vd-navbar` with
`brand`, default (menu, rendered as `.vd-navbar-menu`), and `actions`
slots plus a `.vd-navbar-toggle` burger. Toggling MUST add/remove
`is-open` on the menu and `is-active` on the toggle, create/activate a
`.vd-navbar-overlay`, lock body scroll via `body-navbar-open`, and keep
`aria-expanded` (toggle) / `aria-hidden` (menu) in sync.

#### Scenario: mobile toggle round-trip

- **GIVEN** a mounted `VdNavbar` with menu content
- **WHEN** the burger is clicked, then Escape is pressed
- **THEN** the menu gains `is-open`, the toggle `is-active` +
  `aria-expanded="true"`, `body` gains `body-navbar-open`, the overlay is
  active — and all of it reverts on Escape

#### Scenario: resize past the breakpoint closes

- **GIVEN** an open mobile menu with `--vd-breakpoint-lg: 992px`
- **WHEN** the window resizes to 1200 px wide and the debounce elapses
- **THEN** the menu closes

#### Scenario: mobile submenu toggling

- **GIVEN** a dropdown entry in the menu below the breakpoint
- **WHEN** its parent link is clicked twice
- **THEN** its `.vd-navbar-dropdown-menu` gains then loses `is-open` and
  no navigation occurs

#### Scenario: unmount cleans global state

- **GIVEN** a mounted navbar with its menu open
- **WHEN** the component unmounts
- **THEN** `body-navbar-open` is gone and the generated overlay is
  removed from the DOM

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The open menu
SHALL close on Escape, on outside click, on overlay click, and
(debounced) when the viewport resizes to at least the breakpoint resolved
from `--vd-breakpoint-lg` (fallback 992). Below the breakpoint, clicking
a `.vd-navbar-dropdown` parent link SHALL toggle `is-open` on its
`.vd-navbar-dropdown-menu` instead of navigating; closing the menu closes
open submenus. For `variant` `glass`/`transparent` the component MUST
delegate scrolled-state handling (`vd-navbar-scrolled` past
`scroll-threshold` prop or the navbar's own height) to the carried
`useNavbarGlassScroll` composable and SHALL NOT duplicate that logic.
Unmount MUST remove the overlay, the body class, and all
document/window listeners.

### Requirement: vd-theme-switcher-component

`VdThemeSwitcher` MUST drive theme mode (`light`, `dark`, `system`) through `useThemePreference()` without touching `localStorage` or `document.documentElement` directly, rendering `.vd-theme-switcher` in menu mode (default, with `VdIcon` mode icons, `menuitemradio` options, keyboard Arrow/Escape focus restoration) or cycle mode (`menu=false`).

#### Scenario: menu selection applies and persists

- **GIVEN** a mounted menu-mode switcher with preference `system`
- **WHEN** the `dark` option is chosen
- **THEN** `<html>` carries `data-theme="dark"`, `localStorage["vanduo-theme-preference"]` is `dark`, and the option has `is-active` + `aria-checked="true"`

#### Scenario: cycle mode advances modes

- **GIVEN** a cycle-mode switcher at `light`
- **WHEN** it is clicked
- **THEN** the preference becomes `dark`, and a further click returns to `system`

#### Scenario: opening by click moves focus into the menu

- **GIVEN** a mounted menu-mode switcher whose menu is closed
- **WHEN** the toggle is activated by click or Enter/Space
- **THEN** the menu opens (`aria-expanded="true"`) and focus moves into the menu

#### Scenario: escape closes and refocuses the toggle

- **GIVEN** an open switcher menu with focus on an option
- **WHEN** Escape is pressed
- **THEN** the menu closes and focus returns to `.vd-theme-switcher-toggle`

#### Scenario: menu keyboard contract

- **GIVEN** an open switcher menu
- **WHEN** ArrowDown then Escape are pressed
- **THEN** focus moves to the next option, then the menu closes and the toggle regains focus

#### Scenario: two theme components stay in sync

- **GIVEN** a mounted `VdThemeSwitcher` and `VdThemeCustomizer`
- **WHEN** the switcher sets `dark`
- **THEN** the customizer's reactive state reflects `dark` without a reload

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

In menu mode it renders `.vd-theme-switcher[data-theme-ui="menu"]` with `<VdIcon>` mode icons, `menuitemradio` options, Arrow/Escape navigation, and outside-click close. With `menu=false` it cycles `system -> light -> dark -> system`.

### Requirement: vd-doc-search-component

`VdDocSearch` MUST render the `.vd-doc-search` markup contract from
`doc-search.js` (1016 lines) as a thin shell over `useDocSearch`.

#### Scenario: results render with ARIA

- **GIVEN** a `VdDocSearch` with a three-document `data` set
- **WHEN** a matching query is typed and the debounce elapses
- **THEN** the results container has `is-open`, the input
  `aria-expanded="true"`, each result is a `role="option"` with the match
  highlighted, and ArrowDown moves `is-active` +
  `aria-activedescendant`

#### Scenario: selection emits and closes

- **GIVEN** open results with an active option
- **WHEN** Enter is pressed
- **THEN** exactly one `select` emit with that result fires and the
  listbox closes

#### Scenario: empty state

- **GIVEN** a query with no matches
- **WHEN** the search settles
- **THEN** the `.vd-doc-search-empty` block renders instead of options

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`VdDocSearch` MUST render the `.vd-doc-search` markup contract from
`doc-search.js` (1016 lines) as a thin shell over `useDocSearch`: an
input wrapper with `.vd-doc-search-input` carrying combobox ARIA
(`role="combobox"`, `aria-autocomplete="list"`, `aria-controls`,
`aria-expanded`, `aria-activedescendant` tracking the active option) and
a `.vd-doc-search-results` listbox that gains `is-open` when open,
rendering `.vd-doc-search-result` options (`role="option"`,
`aria-selected`, `is-active` on the active one) with icon, highlighted
title, excerpt, and category, plus the empty state
(`.vd-doc-search-empty`) and footer hints (`.vd-doc-search-footer`).
Selecting a result (click or Enter) SHALL emit `select` with the result
and close the listbox. The component MUST pass its props (`data`,
`min-query-length`, `max-results`, `debounce-ms`, `placeholder`,
`keyboard-shortcut`) through to the composable and take all behavior from
it.

### Requirement: vd-tree-cascade-default

`VdTree` MUST declare its `cascade` prop with
`withDefaults(defineProps<…>(), { cascade: true })` so the documented
default (parent check cascades to children) actually applies — replacing
the inherited `props.cascade ?? true` expression, which was dead code
because Vue casts an absent optional boolean prop to `false`.

#### Scenario: default now cascades

- **GIVEN** a checkbox `VdTree` mounted without a `cascade` binding, with
  a parent node having two children
- **WHEN** the parent's checkbox is checked
- **THEN** both children become checked and `getChecked()` returns all
  three ids

#### Scenario: explicit opt-out preserved

- **GIVEN** the same tree mounted with `:cascade="false"`
- **WHEN** the parent's checkbox is checked
- **THEN** the children remain unchecked

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

This is a
**documented behavior change** relative to the old `@vanduo-oss/vue`
donor and the carried implementation: mounting `VdTree` with `checkbox`
and without a `cascade` binding now cascades; consumers that relied on
the buggy non-cascading default MUST pass `:cascade="false"`. The change
SHALL be called out in the changelog and migration notes.

### Requirement: modal-focus-management

`VdModal` MUST manage focus for its `role="dialog"`/`aria-modal="true"` panel
via the existing `useFocusTrap` composable: on open it SHALL record the
previously-focused element, move focus into the panel (first focusable, or the
panel itself when none), and trap Tab/Shift+Tab so focus cycles within the
panel; on close it SHALL deactivate the trap and restore focus to the recorded
element.

#### Scenario: Tab focus is trapped within the panel

- **GIVEN** an open `VdModal` with more than one focusable element
- **WHEN** Tab is pressed on the last focusable (or Shift+Tab on the first)
- **THEN** focus wraps to the first (respectively last) focusable inside the
  panel and never leaves it

#### Scenario: focus returns to the opener on close

- **GIVEN** an element focused before a `VdModal` opens
- **WHEN** the modal opens and then closes
- **THEN** focus moved into the dialog on open and is restored to that opener
  element on close

#### Scenario: no Escape leak after unmount-while-open

- **GIVEN** a `VdModal` mounted open
- **WHEN** it is unmounted without closing and Escape is dispatched on `window`
- **THEN** no `close` or `update:open` is emitted (the global handler was
  detached)

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The `window` `keydown` (Escape) handler MUST be removed unconditionally
on teardown via `onBeforeUnmount`/`onScopeDispose` (SSR-guarded), so a modal
unmounted while open cannot leak a global handler that hijacks Escape. All
browser access stays inside lifecycle hooks (SSR-safe).

### Requirement: offcanvas-dialog-scroll-lock

`VdOffcanvas` MUST present its panel as a modal dialog — `role="dialog"`,
`aria-modal="true"`, focus-trapped via `useFocusTrap` with focus restored to
the opener on close, matching `VdModal`. It MUST also release the body scroll
lock it applies on open (`document.body.style.overflow`) in `onBeforeUnmount`
(SSR-guarded), so a panel unmounted while open never leaves the page
permanently unscrollable. Browser access stays inside lifecycle hooks.

#### Scenario: panel is a modal dialog

- **GIVEN** an open `VdOffcanvas`
- **WHEN** the `<aside>` is inspected
- **THEN** it carries `role="dialog"` and `aria-modal="true"`

#### Scenario: scroll lock is released on unmount

- **GIVEN** an open `VdOffcanvas` that set `document.body.style.overflow` to
  `"hidden"`
- **WHEN** it is unmounted while still open
- **THEN** `document.body.style.overflow` is reset to `""`

### Requirement: tabs-aria-keyboard

`VdTabs` MUST implement the WAI-ARIA tabs pattern.

#### Scenario: ARIA wiring and roving tabindex

- **GIVEN** a `VdTabs` with the second tab active
- **WHEN** the rendered DOM is inspected
- **THEN** `.vd-tab-list` has `role="tablist"`, each tab has an `id` and
  `aria-controls` equal to the panel's `id`, the panel has `role="tabpanel"`
  with `aria-labelledby` equal to the active tab's `id`, and only the active
  tab has `tabindex="0"` (the rest `-1`)

#### Scenario: arrow keys move selection and focus

- **GIVEN** a `VdTabs` with the first tab active and focused
- **WHEN** ArrowRight (then ArrowLeft wrapping, Home, End) are pressed
- **THEN** `update:modelValue` emits the target tab id and DOM focus moves to
  that tab button

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`VdTabs` MUST implement the WAI-ARIA tabs pattern: `role="tablist"` on the tab
buttons' direct parent (`.vd-tab-list`, not the outer wrapper); each tab a
`role="tab"` with a stable `id`, `aria-controls` referencing the panel, and a
roving `tabindex` (`0` on the active tab, `-1` on the rest); the panel container
a `role="tabpanel"` with an `id` and `aria-labelledby` referencing the active
tab. `@keydown` ArrowLeft/ArrowRight (wrapping), Home, and End MUST move both
selection (emitting `update:modelValue`) and DOM focus to the target tab. Click
selection is unchanged.

### Requirement: custom-select-active-descendant

`VdCustomSelect` MUST expose no dangling IDREF and MUST announce the active
option to assistive tech. Each option SHALL have a stable `id`; the trigger
button SHALL carry `aria-controls` referencing the listbox's `id` and, while
open, `aria-activedescendant` referencing the active option's `id` (absent when
closed). The former dangling `aria-labelledby` fallback MUST be removed (the
button's visible text is its accessible name).

#### Scenario: active descendant tracks the active option

- **GIVEN** a `VdCustomSelect` with no `id`/`name`
- **WHEN** it is opened and the active option moves with the arrow keys
- **THEN** the button's `aria-activedescendant` equals the active option's `id`
  and always resolves to an element that exists; when closed it is absent

#### Scenario: no dangling IDREF

- **GIVEN** a rendered `VdCustomSelect`
- **WHEN** the trigger's `aria-controls` is resolved
- **THEN** it points at the listbox element that exists, and no
  `aria-labelledby` references a non-existent id

### Requirement: rating-radiogroup-roving

`VdRating` MUST be a valid `role="radiogroup"`: `aria-checked="true"` on exactly
the star equal to `current` (all others `false`), and a roving `tabindex` — `0`
on the selected star (the first star when nothing is selected), `-1` on the
rest (all `-1` when `readonly`). Arrow keys MUST move DOM focus to the newly
active star as they change the value.

#### Scenario: exactly one checked radio

- **GIVEN** a `VdRating` with `modelValue` 3
- **WHEN** the stars are inspected
- **THEN** exactly one star has `aria-checked="true"` (the third) and exactly
  one star has `tabindex="0"`

#### Scenario: focus follows the arrow keys

- **GIVEN** a `VdRating` with `modelValue` 3 and its active star focused
- **WHEN** ArrowRight is pressed
- **THEN** `update:modelValue` emits 4 and DOM focus moves to the fourth star

### Requirement: vd-modal-component

`VdModal` SHALL render `.vd-modal-panel` plus `vd-modal-panel-<size>` for `size` `"sm" | "md" | "lg" | "xl" | "2xl"` (default `"md"`), resolving `--vd-modal-width-*` (`377px`..`1280px` and `2xl: min(95dvw, 95dvh * 1.618)`). Every size class MUST pass `check:classes`. `golden` and `stableHeight` MUST default to `true`.

#### Scenario: size maps to a panel width class

- **GIVEN** a `VdModal` rendered with `size="xl"` or `size="2xl"`
- **WHEN** the panel element is inspected
- **THEN** it carries `vd-modal-panel vd-modal-panel-xl` (resolving `--vd-modal-width-xl` = 1280px) or `vd-modal-panel vd-modal-panel-2xl` (resolving `--vd-modal-width-2xl`), while `size="lg"` resolves `--vd-modal-width-lg` (987px)

### Requirement: v182-component-polish

Datepicker, sidenav, offcanvas, and waypoint behavior SHALL match their documented layout and accessibility contract.

#### Scenario: Datepicker on a wide input

- **GIVEN** a `[data-vd-datepicker]` input wider than the calendar
- **WHEN** the popup opens
- **THEN** the popup MUST NOT receive an inline min-width from the input and each weekday header MUST be horizontally centered over its day column

#### Scenario: Waypoint click inside an overflow container

- **GIVEN** a nav whose `data-vd-waypoint-nav` resolves to a scroll container
- **WHEN** a link is clicked
- **THEN** only that container MUST scroll, the document scroll position MUST NOT change, the clicked link MUST become active, and scrolling MUST be instant under `prefers-reduced-motion: reduce`

#### Scenario: Sidenav trigger state and unmount scroll-lock

- **GIVEN** a `[data-sidenav-toggle]` trigger wired by `useSidenav` or an open `VdSidenav`
- **WHEN** its drawer opens, closes, or unmounts
- **THEN** the trigger MUST carry `aria-controls` and synced `aria-expanded`, and unmounting the last open drawer MUST release body scroll lock

### Requirement: vd-tabs-named-panels

`VdTabs` SHALL support optional named `#panel-<id>` slots alongside the default `<slot />`, rendering `.vd-tab-content` + `.vd-tab-pane` elements (with `.vd-tabs-stable` when `stable` is true) so CSS Grid tallest-pane height stacking works in SFC templates and inside `VdModal`.

#### Scenario: Named panel slots render grid-stackable panes

- **GIVEN** a `VdTabs` with `#panel-<id>` slots and `stable` enabled
- **WHEN** it renders
- **THEN** the root carries `vd-tabs-stable`, `.vd-tab-content` contains one `.vd-tab-pane` per tab, only the active pane has `is-active`, and inactive panes carry `inert`

#### Scenario: default size is md

- **GIVEN** a `VdModal` rendered without a `size` prop
- **WHEN** the panel element is inspected
- **THEN** it carries `vd-modal-panel-md`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Widening the union is additive
and MUST NOT change the default or the `sm` / `md` / `lg` behavior.

### Requirement: VdGlobalSearch command palette

The library SHALL export `VdGlobalSearch` — a Teleport dialog with overlay,
grouped results, optional AI toggle, and keyboard navigation.

#### Scenario: Opens with Cmd/Ctrl+K

- **WHEN** `shortcut` is enabled and the user presses Cmd/Ctrl+K outside an editable field
- **THEN** the modal SHALL open and focus the search input

### Requirement: useGlobalSearch adapter injection

The composable SHALL accept a `GlobalSearchAdapter` with async `search(query, { ai })`.

#### Scenario: Queries the injected adapter

- **WHEN** the user types a query and the debounce window elapses
- **THEN** the composable SHALL call `adapter.search(query, { ai })` and expose the
  returned groups as results, without importing any search engine itself

#### Scenario: AI stays opt-in

- **WHEN** the AI toggle has not been enabled by the user
- **THEN** the composable SHALL pass `ai: false` to the adapter and render no AI notice

### Requirement: vd-dock-tint-mode

`VdDock` MUST accept a **`tintMode` prop (`surface` | `accent`, default `surface`)** controlling how `tint` is applied across `DOCK_TINTS` (including vivid hues `crimson`, `vermilion`, `gold`, `forest`, `cobalt`, and `deep-purple`).

#### Scenario: accent tint keeps the hue but not the surface

- **GIVEN** `VdDock` with `tint="blue"` and `tint-mode="accent"`
- **WHEN** the DOM is inspected
- **THEN** the root carries both `vd-dock-tint-blue` and `vd-dock-tint-accent`

#### Scenario: surface is the default tint mode

- **GIVEN** `VdDock` with `tint="blue"` and no `tint-mode`
- **WHEN** the DOM is inspected
- **THEN** the root carries `vd-dock-tint-blue` and does not carry `vd-dock-tint-accent`

#### Scenario: vivid tint applies dock tint class

- **GIVEN** `VdDock` with `tint="crimson"` and `tint-mode="accent"`
- **WHEN** the DOM is inspected
- **THEN** the root carries both `vd-dock-tint-crimson` and `vd-dock-tint-accent`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`surface` MUST paint the dock background from the tint hue; `accent` MUST add `.vd-dock-tint-accent` alongside `.vd-dock-tint-{hue}` so the pill renders as constant ink while `--vd-dock-tint` stays set for items and `#brand`. An out-of-range `tintMode` MUST fall back to `surface`, and `tintMode="accent"` without a `tint` MUST be a no-op. The package root MUST export `DOCK_TINT_MODES` and `DockTintMode` alongside the other `DOCK_*` constants and types.

### Requirement: vd-dock-component

The package root MUST export `VdDock`: a slot-driven glass dock (`#brand`,
default items, `#actions`) rendered as `<nav class="vd-dock">`.

#### Scenario: default chrome classes

- **GIVEN** `VdDock` mounted with a brand slot
- **WHEN** the DOM is inspected
- **THEN** the root is `nav.vd-dock.vd-dock-fixed.vd-glass.vd-glass-34` with
  `is-horizontal` and `aria-label="Primary"` and `vd-dock-edge-bottom`

#### Scenario: placement morph pair

- **GIVEN** `VdDock` with `placement="top"`
- **WHEN** the brand button is clicked on a wide viewport
- **THEN** `update:placement` SHALL emit `"right"` after the morph and the root
  SHALL have `.vd-dock-edge-right`

#### Scenario: edges cycle

- **GIVEN** `VdDock` with `cycle="edges"` on a wide viewport
- **WHEN** the brand button is clicked four times
- **THEN** `update:placement` SHALL emit `left`, then `top`, then `right`,
  then `bottom`

#### Scenario: orientation v-model toggle

- **GIVEN** `VdDock` with `brandToggles` and a wide viewport
- **WHEN** the brand button is clicked
- **THEN** `update:orientation` SHALL emit `"vertical"` after the morph (or
  immediately when reduced motion is preferred)

#### Scenario: contained position

- **GIVEN** `VdDock` with `position="contained"`
- **WHEN** the DOM is inspected
- **THEN** the root SHALL have `.vd-dock-contained` and MUST NOT have
  `.vd-dock-fixed`

#### Scenario: tint and radius

- **GIVEN** `VdDock` with `tint="violet"` and `radius="2"`
- **WHEN** the DOM is inspected
- **THEN** the root SHALL have `.vd-dock-tint-violet` and
  `--vd-dock-radius` resolving to `2rem`

#### Scenario: persist default off

- **GIVEN** `VdDock` mounted without `persist`
- **WHEN** orientation changes
- **THEN** `localStorage` MUST NOT receive a `*-dock-orient` key

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

It SHALL
support `v-model:orientation` (`horizontal` | `vertical`), `v-model:placement`
(`bottom` | `top` | `left` | `right`, default `bottom`), `position`
(`fixed` | `contained`, default `fixed`), `dark` (default true), `tint`
(`red` | `orange` | `yellow` | `green` | `teal` | `blue` | `violet` | `pink`),
`glass` (Seemore steps `1` | `2` | `3` | `5` | `8` | `13` | `21` | `34`,
default `34`), `radius` (dock-own scale, default `1.25`), `itemLayout`
(`stack` | `inline`, default `stack`), `brandToggles` (default true),
`persist` (default false), `cycle` (`pair` | `edges`, default `pair`), and
`label` (default `"Primary"`).
Brand click SHALL toggle orientation when `brandToggles` is true and the
viewport is not narrow. The brand control MUST set `aria-pressed` when
orientation is vertical and MUST be disabled when toggle is unavailable.
The root MUST apply `.vd-glass` plus `.vd-glass-{glass}` and phase classes
`is-horizontal` | `is-square` | `is-vertical` | `is-morphing` and
`vd-dock-edge-{bottom|top|left|right}`. Brand click SHALL toggle the opposite
axis of the current pair (`bottom` ↔ `left`, `top` ↔ `right`) when
`cycle` is `pair` (the default). When `cycle` is `edges`, brand click SHALL
walk `bottom` → `left` → `top` → `right` → `bottom`. Default `toggle()`
MUST remain the pair morph.
`position="contained"` MUST use absolute positioning relative to the nearest
positioned ancestor. `position="fixed"` MUST attach to the viewport.
`--vd-dock-radius` MUST default to `1.25rem` and MUST NOT read
`--vd-radius-scale`. Allowed radius values: `0.5`, `0.75`, `1`, `1.25`,
`1.5`, `2`, `9999`. The global theme `RadiusOption` list MUST remain capped
at `0.5`.
The component MUST NOT bake an oola / ū mark. Brand content is the `#brand`
slot. The component MUST NOT pad the document.

### Requirement: vd-code-snippet-chrome-mode

When any of `html`, `css`, `js`, `shell`, `vue`, or `json` is a non-empty string, `VdCodeSnippet` MUST render chrome mode (`div.vd-code-snippet`) with tab order HTML -> Shell -> CSS -> JavaScript -> Vue -> JSON, `defaultOpen` (default `false`), `toggleLabel` (default `"Show Code"`), `expandedLabel` (default `"Hide Code"`), `collapsible` (default `true`), and `copyable` (default `true`).

#### Scenario: tab order and labels

- **GIVEN** `VdCodeSnippet` mounted with all six tab props
- **WHEN** the tablist is inspected
- **THEN** tabs render in order HTML, Shell, CSS, JavaScript, Vue, JSON with `role="tab"` and matching `data-lang`

#### Scenario: collapse and expand

- **GIVEN** chrome mode with `collapsible` (default) and `defaultOpen` false
- **WHEN** the toggle is clicked
- **THEN** `data-expanded` becomes `"true"`, `aria-expanded` becomes `"true"`, toggle label switches from `"Show Code"` to `"Hide Code"`, and the active pane has `tabindex="0"`

#### Scenario: non-collapsible omits the attribute

- **GIVEN** chrome mode with `collapsible` false
- **WHEN** the DOM is inspected
- **THEN** `data-collapsible` is absent, the toggle does not render, and content is visible

#### Scenario: tab props win over code

- **GIVEN** `code` and a non-empty `html` prop
- **WHEN** mounted
- **THEN** root is `div.vd-code-snippet` and not `figure`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Tabs use `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, Arrow Left/Right and Home/End keyboard navigation; copy writes the raw active-tab source.

### Requirement: vd-code-snippet-highlight-hook

`VdCodeSnippet` MAY accept `highlight?: (code: string, language: string) =>
string`. When absent, source MUST render via text interpolation (`{{
code }}`) so markup in the source cannot become DOM. When present, the
return value MUST be injected with `v-html`. The function MUST return
escaped HTML. Copy MUST still use the raw source. In chrome mode the
`language` argument SHALL be the tab key (`html`, `js`, `vue`, …), not a
cbun language id.

#### Scenario: default path escapes

- **GIVEN** simple or chrome mode with no `highlight` and source containing
  `<img>` / `<script>` markup
- **WHEN** the DOM is inspected
- **THEN** no `img` or `script` element SHALL exist and the text content
  SHALL equal the raw source

#### Scenario: hook uses v-html and copy stays raw

- **GIVEN** chrome mode with `highlight` returning marked HTML
- **WHEN** the active pane and copy button are used
- **THEN** the pane SHALL contain the hook’s HTML nodes and clipboard
  write SHALL receive the raw source

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The component MUST NOT accept a parallel
`highlightedHtml` string prop and MUST NOT import `@vanduo-oss/vd3-cbun`
or `highlight.js`.

### Requirement: vd-code-snippet-simple-mode-unchanged

Simple mode (`code` without tab props) MUST keep the carried figure
contract: `figure.vd-code-snippet > pre.vd-code-snippet-pre.language-* >
code` with `data-language`, and a `button.vd-btn.vd-btn-ghost.vd-btn-sm.vd-code-snippet-copy`
when `copyable` is true (default). Default `language` remains `"html"`.

#### Scenario: figure contract

- **GIVEN** `VdCodeSnippet` mounted with `code` only
- **WHEN** the DOM is inspected
- **THEN** the root SHALL be `figure.vd-code-snippet` and the `pre` SHALL
  have `.vd-code-snippet-pre`, `.language-html`, and `data-language="html"`

### Requirement: vd-button-ink-variant

vd3 SHALL provide a `.vd-btn-ink` button variant: a transparent fill with a
single fat (2px) primary outline at rest, and a scheme-aware hover fill
(black in light, primary in dark). `VdButton` SHALL accept `variant="ink"`
and emit that class. The variant MUST NOT alter `.vd-btn-outline*`,
`.vd-btn-ghost*`, or `.vd-btn-ring` rendering.

#### Scenario: VdButton exposes the variant

- **GIVEN** `VdButton` mounted with `variant="ink"`
- **WHEN** the rendered root element's classes are inspected
- **THEN** `vd-btn` and `vd-btn-ink` SHALL be present
- **AND** `vd-btn-outline` and `vd-btn-ring` SHALL be absent unless those
  treatments were also requested
- **AND** the class SHALL be resolvable by `scripts/check-class-coverage.mjs`
  against the built stylesheet

#### Scenario: Resting ink is a fat single stroke

- **GIVEN** an element with `class="vd-btn vd-btn-ink"`
- **WHEN** it is rendered at rest
- **THEN** the fill SHALL be transparent
- **AND** the border SHALL be a 2px solid primary stroke on the button's
  own border box (not a detached `.vd-btn-ring` `::before`)
- **AND** the label colour SHALL be primary

#### Scenario: Hover fill follows the colour scheme

- **GIVEN** an enabled `.vd-btn-ink` in a light scheme
- **WHEN** it is hovered
- **THEN** the fill and border SHALL be `--vd-color-black` and the label
  SHALL use `--vd-color-white`
- **AND GIVEN** the same control in a dark scheme (`[data-theme="dark"]`,
  or `prefers-color-scheme: dark` when `data-theme` is unset)
- **THEN** the fill and border SHALL be `--vd-color-primary` and the label
  SHALL use `--vd-text-on-primary`

#### Scenario: Existing outline, ghost, and ring treatments stay put

- **GIVEN** the stylesheet before and after this change
- **WHEN** a `.vd-btn-outline`, `.vd-btn-ghost`, or `.vd-btn-ring` button
  is rendered
- **THEN** its selectors and hover behaviour SHALL be unchanged
- **AND** ink MAY still compose with `.vd-btn-ring` when both classes are
  present

#### Scenario: A visually-hidden child does not stretch the label box

- **GIVEN** a `.vd-btn` whose accessible name includes a
  `.vd-visually-hidden` child (for example a new-tab hint)
- **WHEN** it is laid out
- **THEN** that child SHALL be taken out of flow and SHALL NOT add a
  sibling gap from `.vd-btn > * + *`
- **AND** the visible label SHALL remain vertically centered in the
  control

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Light-scheme hover is an intentional white-on-black surface and MUST use
`--vd-color-white` (not `--vd-text-on-primary`, which is on-fill ink and is
black on the default indigo rest fill). Dark-scheme hover MUST use
`--vd-text-on-primary` on the solid primary fill.

### Requirement: vd-checkbox-component

The package root MUST export `VdCheckbox`: a single boolean checkbox using the
existing `.vd-form-check` / `.vd-form-check-input` / `.vd-form-check-label`
markup. It SHALL support `v-model` (`modelValue: boolean`), `label`, `name`,
`id`, `disabled`, and `size` (`sm` | `md` | `lg`). `VdCheckboxGroup` MUST remain
the control for named option sets.

#### Scenario: boolean v-model round-trip

- **GIVEN** `VdCheckbox` mounted with `modelValue` false
- **WHEN** the input is checked
- **THEN** `update:modelValue` SHALL emit `true`

#### Scenario: label is associated

- **GIVEN** `VdCheckbox` with `label="Remember me"` and `id="remember"`
- **WHEN** the DOM is inspected
- **THEN** the label `for` matches the input `id`

### Requirement: vd-otp-input-component

The package root MUST export `VdOtpInput`: `length` grouped digit inputs
(default 6), `v-model` as a string of digits, `inputmode="numeric"`, paste that
fills consecutive cells, Backspace on an empty cell focusing the previous cell,
and `autocomplete="one-time-code"` on the first cell. Each cell SHALL have an
accessible name. The component MUST NOT call WebOTP / SMS retriever APIs.

#### Scenario: paste fills cells

- **GIVEN** a 6-cell `VdOtpInput`
- **WHEN** `"123456"` is pasted into the first cell
- **THEN** `update:modelValue` SHALL emit `"123456"` and each cell SHALL show
  one digit

#### Scenario: backspace moves left

- **GIVEN** the second cell is focused and empty
- **WHEN** Backspace is pressed
- **THEN** focus SHALL move to the first cell

### Requirement: vd-auth-card-component

`VdAuthCard` MUST compose `VdCover` + `VdCenter` + `VdCard` and expose slots
`brand`, `title`, default, `alert`, and `footer`. `glass` and `elevated` SHALL
forward to `VdCard`. When `framed` is false, the cover/center/card shell MUST
be omitted and only the inner stack rendered.

#### Scenario: glass card shell

- **GIVEN** `VdAuthCard` mounted with `glass`
- **WHEN** the DOM is inspected
- **THEN** a `.vd-card.vd-card-glass` SHALL be present inside `.vd-cover`

### Requirement: vd-login-component

`VdLogin` MUST render a labelled identifier field and a password field with
`revealPassword`, a submit `VdButton` honouring `loading`, optional remember-me
`VdCheckbox`, optional social `providers` that emit `social` with the provider
`id`, a `VdSeparator` labelled "or" when providers exist, and slots `extra`
(inside the form) and `links`. Submit SHALL emit `{ identifier, password,
remember }` and MUST NOT perform network I/O. Parent-provided `error` /
`message` SHALL render via `VdAlert`.

#### Scenario: submit payload

- **GIVEN** a filled login form with remember-me checked
- **WHEN** the form is submitted
- **THEN** `submit` SHALL emit `{ identifier, password, remember: true }`

#### Scenario: social emit

- **GIVEN** `providers: [{ id: "github", label: "GitHub", icon: "github-logo" }]`
- **WHEN** that button is clicked
- **THEN** `social` SHALL emit `"github"` and the form SHALL NOT submit

#### Scenario: autocomplete tokens

- **GIVEN** default `VdLogin` (email identifier)
- **WHEN** the inputs are inspected
- **THEN** the identifier SHALL have `autocomplete="email"` and the password
  SHALL have `autocomplete="current-password"`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Credential fields MUST NOT set
`autocomplete="off"`.

### Requirement: vd-sign-up-component

`VdSignUp` MUST collect name, email, password, confirm-password, and a terms
`VdCheckbox`. Confirm MUST use the `useValidate` match message ("Fields do not
match") when the two passwords differ; submit SHALL be suppressed until they
match. Password fields SHALL use `autocomplete="new-password"` and
`revealPassword`. Optional `avatarSrc` / `avatarInitials` MAY render a
`VdAvatar` in the brand slot (display only — no file input).

#### Scenario: confirm mismatch

- **GIVEN** password `"secret1"` and confirm `"secret2"`
- **WHEN** the form is submitted
- **THEN** no `submit` emit SHALL occur and the confirm field SHALL show
  "Fields do not match"

### Requirement: vd-forgot-password-component

`VdForgotPassword` MUST render a labelled email field (`autocomplete="email"`)
and a submit button, emitting `{ email }` on submit, with `#extra`, `error`,
and `message` matching the other screens.

#### Scenario: email submit

- **GIVEN** email `"ada@example.com"`
- **WHEN** the form is submitted
- **THEN** `submit` SHALL emit `{ email: "ada@example.com" }`

### Requirement: vd-image-box-component

`VdImageBox` MUST render one image from `src` or many from `items`, using
`layout` `grid`, `masonry`, `bento`, `filmstrip`, or `single` (default `single`
for one image and `grid` for several). Thumbnails MUST set `loading="lazy"`,
`decoding="async"`, and `data-image-box` so `useImageBox` opens the shared
lightbox. `captionDisplay` `below` and `overlay` MUST render a figcaption;
`lightbox` MUST keep the caption on the trigger only.

#### Scenario: masonry gallery

- **GIVEN** `VdImageBox` with two items, `layout="masonry"`, and `captionDisplay="below"`
- **WHEN** it is mounted
- **THEN** the root has class `vd-image-gallery-masonry` and two lazy images

### Requirement: dock-item-affordance

`VdDock` MUST accept `itemLayout` `stack`, `inline`, or `auto` (`auto` is inline
on horizontal edges and stacked on vertical edges), `brandCorner="consistent"`,
and `brandSpin`. `VdDockItem` MUST support `href` (rendered as an anchor),
`badge`, `activeIconFill`, and `tooltip`, including an automatic dock tooltip
when `itemLayout` is `auto` on a vertical edge.

#### Scenario: auto layout follows the edge

- **GIVEN** a dock with `itemLayout="auto"`
- **WHEN** it rests on the bottom edge and another rests on the left edge
- **THEN** the bottom dock includes `vd-dock-items-inline` and the left dock
  includes `vd-dock-items-stack`, and both include `vd-dock-items-auto`

### Requirement: vd-color-rosette

vd3 SHALL provide `VdColorRosette`, a controlled color radiogroup that does not read or write theme state. It SHALL accept `options` (`value`, `label`, `color`), `modelValue`, `shape` (`"blade"` default or `"dot"`), `legend`, and `ariaLabel`. Choosing an option SHALL emit `update:modelValue`. Pointer enter on an option SHALL emit `hover`. Leaving the wheel SHALL emit `leave`.

#### Scenario: Blade shape renders the flared paddle

- **GIVEN** `VdColorRosette` mounted with `shape="blade"` and two or more options
- **WHEN** the wheel is rendered
- **THEN** the root SHALL be `role="radiogroup"` with class `vd-color-rosette`
- **AND** each option SHALL be a `role="radio"` button containing an SVG path of the flared paddle
- **AND** each option SHALL paint its `color` as a solid circle through `--vd-swatch-color`
- **AND** options on the left hemisphere SHALL carry `is-left` so their labels stay upright

#### Scenario: Dot shape renders a ring of solid circles

- **GIVEN** `VdColorRosette` mounted with `shape="dot"`
- **WHEN** the wheel is rendered
- **THEN** the root SHALL also carry `is-dot`
- **AND** each option SHALL be a solid circular swatch without the paddle SVG

#### Scenario: Selection and keyboard

- **GIVEN** a rosette whose `modelValue` matches one option
- **WHEN** that option is inspected
- **THEN** it SHALL be `aria-checked="true"` and tabbable
- **AND** the other options SHALL be `tabindex="-1"`
- **AND WHEN** ArrowRight, ArrowDown, ArrowLeft, ArrowUp, Home, or End is pressed on the radiogroup
- **THEN** `update:modelValue` SHALL emit the newly checked value
- **AND** focus SHALL move to that option

#### Scenario: Hover is reported and does not commit

- **GIVEN** a mounted rosette
- **WHEN** the pointer enters an option
- **THEN** `hover` SHALL emit that option's value
- **AND** `update:modelValue` SHALL NOT emit until the option is activated
- **AND WHEN** the pointer leaves the wheel
- **THEN** `leave` SHALL emit

#### Scenario: Reduced motion drops the hover scale

- **GIVEN** `prefers-reduced-motion: reduce` without `data-motion="full"`, or `data-motion="reduce"`, or `data-motion="off"`
- **WHEN** a blade or dot is hovered
- **THEN** the hover magnification SHALL NOT apply
- **AND** the item transitions SHALL be suppressed

### Requirement: vd-theme-customizer-v2-component

`VdThemeCustomizer` MUST render `.vd-theme-customizer` with `.vd-theme-customizer-trigger` and support `variant` (`panel` | `swatches` | `studio`), `studioSize` (`full` | `compact`), `studioAlign`, `showScheme`, `copyable`, `Unified | Split` primary mode, `:palettes`, `:iconPacks`, `@select:iconPack`, and `:favicon`. Built-in triggers and controls SHALL render via `<VdIcon>`.

#### Scenario: panel and studio variants open and commit choices

- **GIVEN** `VdThemeCustomizer` mounted with `variant="panel"` or `variant="studio"`
- **WHEN** the trigger is clicked and swatches, palette, or icon packs are selected
- **THEN** the matching surface opens, writes through the theme/icon-pack singletons when uncontrolled, and emits `select:*` events

#### Scenario: controlled mode emits without mutating storage

- **GIVEN** `variant="swatches"` or `variant="studio"` with `:primary="'blue'"`
- **WHEN** `teal` is clicked
- **THEN** `update:primary` and `select:primary` emit `teal` while `localStorage` remains untouched

### Requirement: vd-dock-item-v2-component

The package root MUST export `VdDockItem`: a `button.vd-dock-item` (or anchor with `href`) with an optional `icon` rendered via `<VdIcon>`, a `.vd-dock-label`, `badge`, `activeIconFill`, `tooltip`, and `active` (`.is-active` + `aria-current="page"`).

#### Scenario: active item renders icon and label

- **GIVEN** `VdDockItem` with `label="Home"`, `icon="house"`, `active`
- **WHEN** the DOM is inspected
- **THEN** the button has `.is-active`, `aria-current="page"`, `.vd-dock-label` `Home`, and a `<VdIcon>` SVG

### Requirement: vd-icon-component

`VdIcon` MUST render inline SVGs resolved from `BUILTIN_ICON_PACK` via `resolveIcon(name, { filled, bold }, pack)` using `currentColor`, supporting `name`, `filled`, `bold`, `size` (`sm` | `md` | `lg`), and optional `pack` override without requiring bundled third-party icon fonts.

#### Scenario: built-in and pack-overridden icons render

- **GIVEN** `<VdIcon name="check" />`
- **WHEN** mounted without external icon packs
- **THEN** an inline `<svg>` from `BUILTIN_ICON_PACK` renders with `currentColor`

### Requirement: vd-button-and-group-v2-upgrades

`VdButton` MUST support `neutral` variant, `outline`, `circle` (paired with `icon` for 1:1 round buttons), `active`, `pressed` (`aria-pressed`), and `value`; `VdButtonGroup` MUST support segmented single-select `v-model` (`modelValue`, propagating `aria-pressed`/`.is-active` via injection) and `toolbar` mode (`role="toolbar"` with roving Arrow/Home/End focus).

#### Scenario: segmented button group updates v-model

- **GIVEN** `VdButtonGroup` with `modelValue="day"` and child `VdButton` items with `value`
- **WHEN** another child button is clicked
- **THEN** `update:modelValue` emits its `value` and `aria-pressed` moves accordingly

### Requirement: vd-stepper-component

The package root MUST export `VdStepper` and `StepperStep`: supporting `modelValue` (0-based active step), `steps`, `orientation` (`horizontal` | `vertical`), `clickable`, `animated` (reactive `is-revealed` + `IntersectionObserver`), `variant` (`primary` | `success`), exposed `next`/`prev`/`setStep`, and `update:modelValue` / `change` emits.

#### Scenario: stepper reveals and navigates steps

- **GIVEN** `VdStepper` with `steps` and `animated`
- **WHEN** mounted and `next()` is invoked
- **THEN** `is-revealed` is present, completed steps show check icons, and `update:modelValue` / `change` emit

### Requirement: vd-datepicker-and-timepicker-components

The package root MUST export `VdDatepicker` (with `DateRangeValue`) and `VdTimepicker`: `VdDatepicker` supporting single and `range` selection, `inline` mode, `min`/`max`, `format`, `clearable`, `showFooter` (`Today`/`Clear`), and keyboard-focusable header title drill-up; `VdTimepicker` supporting `columns` and `list` modes, `12h`/`24h` `format`, `step`, `inline`, and `Now`/`Clear` footer.

#### Scenario: datepicker and timepicker emit selections

- **GIVEN** `VdDatepicker` in inline/range mode and `VdTimepicker` in columns/list mode
- **WHEN** dates or times are selected
- **THEN** `update:modelValue` and `select` emit the formatted values

### Requirement: vd-slider-and-switch-v2-upgrades

`VdSlider` MUST support single number and dual-thumb `[min, max]` range `v-model`, live `--vd-slider-progress` fill, `size` (`sm` | `md` | `lg`), status `variant`, `ticks`, `tooltip`, and `showValue`; `VdSwitch` MUST support golden-ratio pill sizes (`sm` | `md` | `lg`), status `variant`, and preserved contrast on `:disabled:checked`.

#### Scenario: dual-thumb slider emits tuple

- **GIVEN** `VdSlider` with `range` and `modelValue="[20, 80]"`
- **WHEN** a thumb changes
- **THEN** `update:modelValue` emits an updated `[min, max]` tuple

### Requirement: vd-flow-v2-upgrades

`VdFlow` MUST support `modelValue`, `total`, `loop`, `fade`, `autoplay`, `interval`, `indicators` (`>=24x24px` targets), `controls` (`inline` | `overlay` | `none`), `size` (`compact` | `md` | `lg`), WCAG Pause/Play autoplay toggle, and ArrowLeft/ArrowRight navigation.

#### Scenario: flow autoplay pause toggle and navigation

- **GIVEN** `VdFlow` with `autoplay` and `indicators`
- **WHEN** Pause/Play or Next is clicked
- **THEN** autoplay pauses/resumes and `update:modelValue` emits the next slide index

### Requirement: vd-flex-deck-component

The package root MUST export `VdFlexDeck` and `FlexDeckItem`: supporting `items`, `modelValue`, `#item` and `#icon` slots, `update:modelValue` and `select` emits, and click/keyboard navigation.

#### Scenario: flex deck activates selected card

- **GIVEN** `VdFlexDeck` with three `FlexDeckItem` entries
- **WHEN** an item is clicked or activated by keyboard
- **THEN** `update:modelValue` and `select` emit for that item

### Requirement: vd-golden-section-component

The package root MUST export `VdGoldenSection` (with `GoldenSectionVariant`, `GoldenSectionOrientation`, `GoldenSectionAspect`, `GoldenSurfaceName`) supporting `variant` (`"row"` | `"tile"`, default `"row"`), `reversed`, `orientation` (`"landscape"` | `"portrait"`), `aspect` (`"golden"` | `"square"`), `surface`, `surfaceStep` (`3 | 5 | 8`), `glassStep` (`3 | 5 | 8`), `parallax`, `eyebrow`, `title`, `tag`, `as`, and slots `eyebrow`, `title`, `lead`, `default`, `actions`, and `aside`.

#### Scenario: row variant renders 1:1.618 split and wires aria-labelledby

- **GIVEN** `VdGoldenSection` mounted with `title="Spine"` and an `aside` slot
- **WHEN** rendered in default and `reversed` modes
- **THEN** the root `<section>` carries `aria-labelledby` pointing to the title id, `.vd-golden-section-row` is applied, and `reversed` adds `.is-reversed`

#### Scenario: tile variant supports golden landscape, portrait, and square

- **GIVEN** `VdGoldenSection` mounted with `variant="tile"`
- **WHEN** `orientation="portrait"` or `aspect="square"` is set
- **THEN** `.vd-golden-section-tile` applies `.is-portrait` or `.is-square` respectively without breaking SSR

#### Scenario: parallax disables cleanly when surface is none or parallax is false

- **GIVEN** `VdGoldenSection` with `surface="none"` or `:parallax="false"`
- **WHEN** rendered
- **THEN** `.vd-parallax` and `.vd-surface` backdrop classes are omitted when appropriate without runtime errors

### Requirement: vd-golden-bento-component

The package root MUST export `VdGoldenBento` (with `GoldenBentoDirection`) rendering a `.vd-golden-bento` Fibonacci-square spiral container supporting `direction` (`"cw"` | `"ccw"`, default `"cw"`), `as`, `label`, and `data-count` derived from slotted children.

#### Scenario: bento renders clockwise and counter-clockwise spiral grid

- **GIVEN** `VdGoldenBento` wrapping three or six `VdGoldenSection` tiles
- **WHEN** mounted with default `direction="cw"` vs `direction="ccw"`
- **THEN** `.vd-golden-bento` sets `data-count` to the child count and applies `.is-ccw` only when `direction="ccw"`

### Requirement: vd-markdown-safe-renderer

vd3 SHALL provide a general-purpose `VdMarkdown` component and an exported `renderMarkdown(source, opts?)` function that convert a Markdown string to HTML using only first-party code.

#### Scenario: raw HTML is escaped

- **GIVEN** `renderMarkdown('<script>alert(1)</script>')`
- **WHEN** the result is assigned as HTML
- **THEN** no `<script>` element SHALL exist in the output
- **AND** the literal text SHALL appear escaped


### Requirement: vd-markdown-safe-renderer-2

The renderer MUST escape all raw HTML in the source before adding its own tags, MUST restrict links to `http:`, `https:`, and `mailto:` destinations (rejecting control characters, HTML entities such as `&colon;`, backslashes, `javascript:`-style schemes, and protocol-relative `//…` URLs — rejected links render as plain text), and MUST emit `rel="noopener noreferrer"` on links.

#### Scenario: dangerous link schemes are neutralized

- **GIVEN** `renderMarkdown('[click](javascript:alert(1))')` and
  `renderMarkdown('[x](//evil.example)')`
- **WHEN** the result is inspected
- **THEN** no `<a>` tag with a non-http(s)/mailto href SHALL exist
- **AND** the link label SHALL render as plain text


### Requirement: vd-markdown-safe-renderer-3

Fenced code blocks MUST be highlighted through the existing `highlightCode` (`vd-tk-*` spans). The renderer MUST support ATX headings, paragraphs, fenced and inline code, bold, italic, strikethrough, links, ordered/unordered lists with 2-space nesting, blockquotes, horizontal rules, and single-newline line breaks (unless `breaks: false`). The renderer MUST NOT throw on partial (mid-stream) input.

#### Scenario: code fences use the first-party highlighter

- **GIVEN** a fenced block with a known language
- **WHEN** rendered
- **THEN** the `<pre><code>` content SHALL contain `vd-tk-*` spans

#### Scenario: VdMarkdown renders the safe HTML

- **GIVEN** `VdMarkdown` mounted with `source` containing Markdown
- **WHEN** the DOM is inspected
- **THEN** the root SHALL be `.vd-markdown` and contain the rendered elements


### Requirement: vd-chat-data-model

vd3 SHALL export the chat data model from the package root: `ChatRole`
(`"system" | "user" | "assistant"`), `ChatStatus` (`"ready" | "submitted" |
"streaming" | "error"`), `ChatPart` (union of `text`, `reasoning`, `tool`,
`file`, `source` parts), `ChatMessage` (`{ id, role, parts, createdAt?,
metadata? }`), `ChatTransport`, plus helpers `chatText(message)` and
`createTextMessage(role, text, id?)`.

#### Scenario: text helper concatenates text parts

- **GIVEN** a message with two `text` parts
- **WHEN** `chatText(message)` is called
- **THEN** the parts' text SHALL be concatenated in order

### Requirement: vd-chat-layout

`VdChat` SHALL render a `.vd-chat` layout with a `header` slot, a default slot
for the messages region, and a `prompt` slot for the composer.

#### Scenario: slots land in regions

- **GIVEN** `VdChat` with all three slots filled
- **WHEN** the DOM is inspected
- **THEN** `.vd-chat-header`, `.vd-chat-body`, and `.vd-chat-footer` SHALL each
  contain the respective slot content

### Requirement: vd-chat-messages

`VdChatMessages` SHALL render a scrollable `.vd-chat-messages` region with `role="log"` and `aria-live="polite"`, one `VdChatMessage` per entry of `messages` (overridable via the `message` slot, per-part via the `part` slot), per-role prop overrides via `user` and `assistant`.

#### Scenario: messages render with role defaults

- **GIVEN** one user and one assistant message
- **WHEN** rendered with default props
- **THEN** the user message SHALL have `data-side="right"` and the assistant
  `data-side="left"`


### Requirement: vd-chat-messages-2

It SHALL scroll to the bottom on mount, and while `autoScroll` is true it SHALL keep following new content while the user is within `scrollThreshold` (default 80px) of the bottom; otherwise it SHALL show a scroll-to-bottom button that scrolls smoothly to the bottom on click. When `status` is `"submitted"` it SHALL render a `VdChatTyping` indicator (overridable via the `indicator` slot). When `messages` is empty the `empty` slot SHALL render.

#### Scenario: streaming follow vs. user scroll

- **GIVEN** `autoScroll: true` and the container scrolled to the bottom
- **WHEN** a new part streams in
- **THEN** the container SHALL remain scrolled to the bottom
- **AND WHEN** the user scrolls up beyond the threshold
- **THEN** the scroll-to-bottom button SHALL appear and auto-scroll SHALL pause


### Requirement: vd-chat-message

`VdChatMessage` SHALL render an `<article class="vd-chat-message">` for a `message` (`ChatMessage`) with `data-side` (default by role: user `right`, assistant `left`), `data-variant` (`naked | soft | outline | solid`; default user `soft`, assistant `naked`), optional `avatar` (`{ src?, icon?, alt? }`), `compact`, and `actions` (`{ label, icon?, onClick? }[]`) rendered as labelled icon buttons that also emit `action`.

#### Scenario: role defaults and overrides

- **GIVEN** a user message with `side="left"` passed
- **WHEN** rendered
- **THEN** `data-side` SHALL be `"left"`


### Requirement: vd-chat-message-2

It SHALL render `file` parts as `VdChatAttachment`, `text` parts as `VdMarkdown`, `reasoning` parts as `VdChatReasoning`, `tool` parts as `VdChatTool`, and `source` parts as link chips by default; the `content` slot SHALL override the whole body and the `part` slot individual parts. Slots `leading`, `header`, `files`, `actions` SHALL be supported. `createdAt` SHALL render as a `<time>` in the header area.

#### Scenario: action buttons announce and emit

- **GIVEN** `actions=[{ label: "Copy", icon: "copy" }]`
- **WHEN** the button is clicked
- **THEN** the `action` event SHALL fire with `{ action, message }`
- **AND** the button SHALL carry `aria-label="Copy"`


### Requirement: vd-chat-prompt

`VdChatPrompt` SHALL render a `<form class="vd-chat-prompt">` with an autogrowing `<textarea>` bound to `modelValue` (`update:modelValue`), growing up to `maxRows` (default 8). Enter without Shift SHALL submit; Shift+Enter SHALL insert a newline.

#### Scenario: Enter submits, Shift+Enter does not

- **GIVEN** a mounted `VdChatPrompt` with text
- **WHEN** Enter is pressed without Shift
- **THEN** `submit` SHALL emit with the current text
- **AND WHEN** Enter is pressed with Shift
- **THEN** `submit` SHALL NOT emit


### Requirement: vd-chat-prompt-2

It SHALL emit `submit` with `{ text, files }` and reset the draft via `update:modelValue("")` on submit, re-emit `stop` / `reload` from its default submit button, and support `v-model:files` (`File[]`) with attachment chips in the `header` slot and an attach button (hidden `<input type="file">`) when `allowAttachments`. Slots `header`, `tools`, `footer` SHALL be supported; with no `footer` slot a default footer with `VdChatPromptSubmit` SHALL render.

#### Scenario: autogrow respects maxRows

- **GIVEN** `maxRows: 3`
- **WHEN** the value grows beyond three rows
- **THEN** the textarea height SHALL stop growing and scroll internally


### Requirement: vd-chat-prompt-submit

`VdChatPromptSubmit` SHALL render a button whose behavior follows `status`:
`ready` → send icon + emits `submit`; `submitted` or `streaming` → stop icon +
emits `stop`; `error` → retry icon + emits `reload`. It SHALL accept `disabled`,
`variant`, `color`, `size` forwarded to the underlying `VdButton`.

#### Scenario: status drives the button

- **GIVEN** `status="streaming"`
- **WHEN** the button is clicked
- **THEN** `stop` SHALL emit
- **AND WHEN** `status="error"`
- **THEN** clicking SHALL emit `reload`

### Requirement: vd-chat-typing

`VdChatTyping` SHALL render `.vd-chat-typing` with `role="status"`, three
animated dots, and a screen-reader-only `label` (default "Assistant is
typing"). The dot animation SHALL be disabled under `prefers-reduced-motion` /
`data-motion="reduce|off"`.

#### Scenario: accessible announcement

- **GIVEN** a mounted `VdChatTyping`
- **WHEN** the DOM is inspected
- **THEN** `role="status"` SHALL be present with the label text

### Requirement: vd-chat-shimmer

`VdChatShimmer` SHALL render `.vd-chat-shimmer` showing `text` (default
"Loading") with a CSS gradient shimmer animation, disabled under reduced
motion.

#### Scenario: renders text with shimmer class

- **GIVEN** `text="Thinking"`
- **WHEN** rendered
- **THEN** the element SHALL contain "Thinking" and the shimmer class

### Requirement: vd-chat-reasoning

`VdChatReasoning` SHALL render a collapsible `.vd-chat-reasoning` block with a
toggle button (`aria-expanded`, chevron) labelled "Thinking…" (or `label`),
whose body renders `text` through `VdMarkdown`. While `state` is `"streaming"`
the block SHALL be open; when `state` becomes `"done"` the user's toggle
choice SHALL persist. It SHALL support `open` / `update:open` and an optional
`duration` display.

#### Scenario: streaming auto-opens

- **GIVEN** `state="streaming"`
- **WHEN** rendered
- **THEN** the toggle SHALL have `aria-expanded="true"`
- **AND WHEN** the component updates to `state="done"`
- **THEN** the block SHALL close unless the user opened it

### Requirement: vd-chat-tool

`VdChatTool` SHALL render a collapsible `.vd-chat-tool` row for a tool
invocation: state icon (spinner while running, check when `output-available`,
error icon on `output-error`), title `tool` plus a status caption, and an
expandable body with the pretty-printed JSON of `args` / `result` / `error`
highlighted as JSON. It SHALL auto-open while the state is not terminal.

#### Scenario: terminal states collapse by default

- **GIVEN** `state="output-available"`
- **WHEN** rendered
- **THEN** `aria-expanded` SHALL be `"false"`
- **AND WHEN** `state="input-available"`
- **THEN** `aria-expanded` SHALL be `"true"`

### Requirement: vd-chat-attachment

`VdChatAttachment` SHALL render a `.vd-chat-attachment` chip with a media icon
(image vs generic file by `mediaType`), `name`, an optional upload progress bar
when `progress < 1`, and a remove button (`aria-label="Remove attachment"`)
when `removable` that emits `remove`. It SHALL accept either a `file`
(`ChatFilePart`) or flat `name` / `mediaType` / `url` / `progress` props.

#### Scenario: remove emits

- **GIVEN** a mounted attachment with `removable: true`
- **WHEN** the remove button is clicked
- **THEN** `remove` SHALL emit

### Requirement: vd-chat-palette

`VdChatPalette` SHALL embed chat content in a surface chosen by `variant`: `modal` (default, via `VdModal`), `drawer` (via `VdOffcanvas`, `side` → `placement`), or `floating` (a fixed-position panel). `open` SHALL be controlled via `v-model:open`; `close` SHALL emit on dismissal. The `header` slot (default: title + close button) SHALL be the drag handle for `floating`.

#### Scenario: floating window drags and clamps

- **GIVEN** `variant="floating"` with `pos={x:100,y:100}`
- **WHEN** the header is dragged left by 500px in a 1280px viewport
- **THEN** `update:pos` SHALL emit an x clamped to the viewport margin (≥ 8)


### Requirement: vd-chat-palette-2

For `floating`, `pos` / `windowSize` SHALL be controlled via `v-model:pos` / `v-model:windowSize`; the panel SHALL be draggable by the header and resizable from 8 edges plus a keyboard-accessible `se` handle (arrow keys, Shift for a larger step, `aria-label="Resize chat"`), with all geometry clamped to the viewport (8px margin, min 280×320, max 2400×2000) through the pure helpers in `src/chat/window.ts`.

#### Scenario: resize respects minimum size

- **GIVEN** a floating palette at size 400×500
- **WHEN** the `se` edge is dragged by (-500, -500)
- **THEN** `update:windowSize` SHALL emit at least the minimum 280×320


### Requirement: vd-chat-palette-3

When `persist` is set, `{ pos, size }` SHALL be stored under the `vanduo-chat-<persist>` localStorage key and restored on mount (client-only, SSR-safe). `compact` SHALL propagate to descendant `VdChatMessages` / `VdChatMessage` via provide/inject.

#### Scenario: keyboard resize on the handle

- **GIVEN** focus on the resize handle
- **WHEN** ArrowRight is pressed
- **THEN** `update:windowSize` width SHALL grow by the step (24px; 48px with Shift)

#### Scenario: modal and drawer reuse vd3 primitives

- **GIVEN** `variant="modal" open` and `variant="drawer" open`
- **WHEN** rendered
- **THEN** the content SHALL appear inside `VdModal` / `VdOffcanvas` markup

#### Scenario: compact propagates

- **GIVEN** `VdChatPalette` with `compact` wrapping a `VdChatMessages`
- **WHEN** a message renders
- **THEN** the message SHALL carry `is-compact`


