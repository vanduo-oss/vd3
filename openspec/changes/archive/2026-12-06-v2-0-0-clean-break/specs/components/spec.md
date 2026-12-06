## REMOVED Requirements

### Requirement: vd-theme-customizer-component

**Reason**: Updated in v2.0.0 to remove third-party palette/font-icon assumptions and add `:palettes`, `:iconPacks`, and `@select:iconPack`.
**Migration**: Register extra palettes and icon packs through `paletteOptions` / `iconPackOptions` or props.

### Requirement: vd-dock-item-component

**Reason**: Updated in v2.0.0 to render icons via first-party `<VdIcon>` without bundled icon font dependencies.
**Migration**: Pass `icon` name string; `<VdIcon>` resolves from `BUILTIN_ICON_PACK` or registered pack.

## MODIFIED Requirements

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

## ADDED Requirements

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
