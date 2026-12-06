# composables Specification

## Purpose
The 47 exported Vue composable modules: carryover surface, pure rewrites, motion (`useMotion`), later additions (dock, table state, glass, water field, slider, icon pack, global search), and the v2 chat composables (`useChat`, `useChatWindow`).

## Requirements

### Requirement: pure-composable-carryover

The package root MUST export the 18 pure composables carried from the old
`@vanduo-oss/vue` package — `useAffix`, `useDatepicker`, `useFocusTrap`,
`useGlass`, `useKeyboardNav`, `useMorph`, `useMorphBadges`,
`useNavbarGlassScroll`, `useParallax`, `useScrollspy`, `useSidenav`,
`useStepper`, `useSuggest`, `useTheme` (module), `useThemeBridge`,
`useTimepicker`, `useTooltips`, `useWaypoint` — with identical option
surfaces and behavior.

#### Scenario: carried composables are exported

- **GIVEN** the built package
- **WHEN** the root module's named exports are enumerated
- **THEN** all 18 carried composables are present

#### Scenario: SSR-safe module evaluation

- **GIVEN** a non-browser environment (no `window`/`document` at import time)
- **WHEN** the package root module is imported
- **THEN** no browser API is touched during evaluation

#### Scenario: teardown on unmount

- **GIVEN** a harness component using a carried composable that installs DOM
  listeners or observers (e.g. `useWaypoint`)
- **WHEN** the harness unmounts
- **THEN** the composable's listeners/observers are disconnected

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

All browser access SHALL occur inside
`onMounted`/`onScopeDispose`-style lifecycle hooks or behind
client guards so importing and calling during SSR is safe, and every
listener/observer a composable installs MUST be removed on unmount.

### Requirement: toast-singleton

`useToast` MUST be implemented as a module-scope `reactive()` singleton with
no pinia import (pinia stays out of the peer dependencies), exposing the
exact public API of the old pinia store.

#### Scenario: type lock precedes the implementation

- **GIVEN** the change's task ordering
- **WHEN** the useToast rewrite is implemented
- **THEN** `tests/useToast-api.spec.ts` already pins the exported names,
  types, and `show()` overloads, and the rewrite passes it unmodified

#### Scenario: singleton is shared across callers

- **GIVEN** two components calling `useToast()` / `useToastStore()`
- **WHEN** one shows a toast
- **THEN** the other observes the same entry in the same reactive `queue`

#### Scenario: flexible show signature

- **GIVEN** the singleton
- **WHEN** `show("saved", "success", 3000)` and
  `show({ message: "hi", position: "bottom-center" })` are called
- **THEN** both return distinct string ids and the queued entries carry the
  given type/duration/position with unspecified fields at the framework
  defaults

#### Scenario: no pinia anywhere

- **GIVEN** the `src/` tree and `package.json`
- **WHEN** searched for `pinia`
- **THEN** no import and no dependency/peer entry exists

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`useToast` MUST be implemented as a module-scope `reactive()` singleton with
no pinia import (pinia stays out of the peer dependencies), exposing the
exact public API of the old pinia store: `useToastStore()` and `useToast()`
returning `{ queue, show, dismiss, success, error, warning, info }`, the
`ToastType` / `ToastPosition` / `ToastEntry` / `ToastOptions` types, the
flexible `show()` signature (`show('msg')`, `show('msg', 'success', 3000)`,
`show('msg', { … })`, `show({ message, … })` — each returning the entry id),
and defaults mirroring `framework/js/components/toast.js`
(`duration: 5000`, `position: "top-right"`, `dismissible: true`,
`showProgress: true`, `solid: false`). The public API SHALL be locked by a
type-level test committed BEFORE the rewrite lands.

### Requirement: composable-behavior-specs

Every composable exported from the package root MUST have a jsdom behavior
spec that mounts a harness, drives the relevant DOM/events, and asserts the
composable's observable effects and its cleanup on unmount.

#### Scenario: every exported composable is covered

- **GIVEN** the composable exports in `src/index.ts`
- **WHEN** `pnpm test` runs
- **THEN** each has at least one passing behavior spec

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

### Requirement: use-ripple-rewrite

`useRipple` MUST reproduce `framework/js/components/ripple.js` (74 lines)
within the given root: every `.vd-ripple` / `[data-vd-ripple]` element
gets `mousedown` and passive `touchstart` handlers that append a
`.vd-ripple-wave` span sized to `max(width, height)` of the element and
positioned so the wave centers on the pointer coordinates (element center
when coordinates are unavailable).

#### Scenario: wave spawns at the pointer

- **GIVEN** a mounted harness with a 100×40 `.vd-ripple` button
- **WHEN** `mousedown` fires at client coordinates inside the button
- **THEN** a `.vd-ripple-wave` child exists with width/height `100px` and
  `left`/`top` placing its center at the pointer position

#### Scenario: wave is removed after the animation

- **GIVEN** a spawned wave
- **WHEN** its `animationend` event fires
- **THEN** the wave element is detached from the DOM

#### Scenario: teardown clears waves

- **GIVEN** a harness with an in-flight wave
- **WHEN** the harness unmounts
- **THEN** no `.vd-ripple-wave` remains and the trigger no longer spawns
  waves

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The wave SHALL remove itself on
`animationend`, and teardown MUST remove the handlers and any lingering
`.vd-ripple-wave` elements under the root.

### Requirement: use-search-registry

`useSearch` MUST reproduce the `framework/js/components/search.js`
(107 lines) source registry as a module-scope singleton.

#### Scenario: duplicate registration throws

- **GIVEN** a registered source named `docs`
- **WHEN** `register({ name: "docs", fetch })` is called again
- **THEN** an error is thrown and `list()` still contains one `docs` entry

#### Scenario: query aggregates and isolates failures

- **GIVEN** two sources where one resolves results and one rejects
- **WHEN** `query("token")` resolves
- **THEN** the resolving source's results are present and the failing
  source contributes `{ results: [], error }` without rejecting the whole
  query

#### Scenario: empty query short-circuits

- **GIVEN** registered sources with spy `fetch` functions
- **WHEN** `query("   ")` resolves
- **THEN** every source reports empty results and no `fetch` was invoked

#### Scenario: registry outlives the component

- **GIVEN** a harness that registered a source and then unmounted
- **WHEN** `list()` is read from a new caller
- **THEN** the source is still registered

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`useSearch` MUST reproduce the `framework/js/components/search.js`
(107 lines) source registry as a module-scope singleton: `register(source)`
throws on a missing/empty `name`, a non-function `fetch`, or a duplicate
`name`, and stores a frozen record with `label` defaulting to `name`,
`icon` defaulting to `null`, and `limit` defaulting to `10`;
`unregister(name)` returns a boolean; `list()` returns a frozen array;
`query(text, { signal?, limitPerSource? })` trims the text, resolves
immediately with empty per-source results for an empty query, otherwise
fetches all sources in parallel (passing `{ signal, limit }`), coerces
non-array results to `[]`, captures per-source errors as
`{ results: [], error }`, and rethrows `AbortError`. The registry SHALL
survive component unmount (process-global by design, SSR caveat
documented). The shim signature `useSearch(root)` MUST keep working; the
composable SHALL return the registry API.

### Requirement: use-validate-rewrite

`useValidate` MUST reproduce `framework/js/components/validate.js`
(196 lines) for `[data-vd-validate]` / `.vd-validate` forms in the root:
the ten rules (`required`, `email`, `url`, `number`, `min`, `max`,
`minVal`, `maxVal`, `pattern` with the 100-char ReDoS cap, `match`) parsed
from pipe-separated `data-vd-rules` with `.

#### Scenario: blur validation and error rendering

- **GIVEN** a field with `data-vd-rules="required|email"` in a blur-mode
  form
- **WHEN** it blurs empty
- **THEN** the field has `is-invalid`, `aria-invalid="true"`, and a
  `.vd-validate-error` with `role="alert"` showing "This field is
  required", linked via `aria-describedby`

#### Scenario: parameterized message substitution

- **GIVEN** a field with `data-vd-rules="min:5"` and value `"abc"`
- **WHEN** it is validated
- **THEN** the error text is "Minimum 5 characters required"

#### Scenario: invalid submit is blocked and announced

- **GIVEN** a form with one failing field
- **WHEN** the form submits
- **THEN** submission is prevented, the failing field receives focus, and
  `validate:submit` fires with `detail.valid === false`

#### Scenario: match honors ids

- **GIVEN** `data-vd-rules="match:val-pass"` and an input with id
  `val-pass`
- **WHEN** both fields hold the same value and validation runs
- **THEN** the rule passes

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`useValidate` MUST reproduce `framework/js/components/validate.js`
(196 lines) for `[data-vd-validate]` / `.vd-validate` forms in the root:
the ten rules (`required`, `email`, `url`, `number`, `min`, `max`,
`minVal`, `maxVal`, `pattern` with the 100-char ReDoS cap, `match`) parsed
from pipe-separated `data-vd-rules` with `:`-joined params, first failing
rule wins; messages from `data-vd-msg-<rule>` overrides falling back to
the built-in catalog with `{0}` substitution; modes `blur` (default) /
`input` / `submit` from `data-vd-validate-mode` with the documented
per-field override, blur mode revalidating on input once a field is
marked; field state via `is-valid` / `is-invalid`, `aria-invalid`, and a
generated `.vd-validate-error` (`role="alert"`, linked by
`aria-describedby`); submit validating all fields, focusing the first
invalid field, preventing submission when invalid, and always dispatching
`validate:submit` with `{ valid }`. The `match` rule SHALL resolve by
element id first and then by `[name]` (shim's documented extension). A
returned controller with `validate(): boolean` and
`addRule(name, validator, message?)` SHALL be documented as optional
extensions.

### Requirement: use-timeline-rewrite

`useTimeline` MUST reproduce `framework/js/components/timeline.js`
(255 lines) for `.vd-timeline.vd-timeline-animated` containers in the
root: per-item `--vd-timeline-reveal-delay` staggering (140 ms steps,
index capped at 7); instant reveal of all items when
`prefers-reduced-motion: reduce` matches or IntersectionObserver is
unavailable; otherwise IO-driven `is-revealed` (rootMargin
`0px 0px -10% 0px`, threshold 0.15, unobserve after reveal).

#### Scenario: staggered reveal on intersection

- **GIVEN** an animated timeline with three items
- **WHEN** the items intersect
- **THEN** each gains `is-revealed` and carries reveal delays of 0 ms,
  140 ms, and 280 ms

#### Scenario: reduced motion reveals immediately

- **GIVEN** `prefers-reduced-motion: reduce` matching
- **WHEN** the composable mounts
- **THEN** every item has `is-revealed` without any observer being created

#### Scenario: playback stepping and button state

- **GIVEN** a `.vd-timeline-playback` timeline with two items and
  prev/next buttons
- **WHEN** next is pressed twice
- **THEN** both items are revealed in order and the next button becomes
  `disabled` with `aria-disabled="true"` while prev is enabled

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Containers
with `.vd-timeline-playback` SHALL instead start unrevealed and wire
`[data-vd-timeline-prev|next|play|pause]` controls in the parent scope:
next/prev reveal/unreveal the prefix boundary item, play steps every
800 ms and auto-pauses at the end, buttons keep `disabled` /
`aria-disabled` / `aria-pressed` state. Teardown MUST disconnect the
observer and stop playback timers.

### Requirement: use-popover-rewrite

`usePopover` MUST merge `framework/js/components/bubble.js` (211 lines)
and `framework/js/components/popover.js` (294 lines) behind the shim's
signature, wiring both markup contracts inside the root:
1. **Attribute-built bubble** (`[data-vd-bubble]` / `[data-vd-popover]`
without a target attribute).

#### Scenario: bubble builds and toggles

- **GIVEN** a trigger with `data-vd-bubble="Hello"` and
  `data-vd-bubble-title="Info"`
- **WHEN** it is clicked
- **THEN** a `.vd-bubble-content[role="dialog"]` with a header, close
  button, and body text "Hello" becomes visible, the trigger has
  `aria-expanded="true"`, and `bubble:show` fired

#### Scenario: bubble HTML is sanitized

- **GIVEN** `data-vd-bubble-html` containing `<b>hi</b><script>x()</script>`
- **WHEN** the bubble opens
- **THEN** the body renders the bold text and no `script` element exists

#### Scenario: panel popover honors trigger modes

- **GIVEN** a `.vd-popover-trigger` with `data-vd-popover-target="#p"` and
  `data-vd-popover-trigger="hover"`
- **WHEN** the pointer enters the trigger
- **THEN** panel `#p` un-hides with `data-placement` set, and it hides
  after the pointer leaves both trigger and panel

#### Scenario: placement flips on overflow

- **GIVEN** an open panel placed `bottom` whose height overflows the
  viewport bottom
- **WHEN** the flip pass runs
- **THEN** the panel repositions with `data-placement="top"`

#### Scenario: escape and outside click close

- **GIVEN** an open click-mode bubble or popover
- **WHEN** Escape is pressed (or a click lands outside trigger and panel)
- **THEN** it closes, `aria-expanded` returns to `"false"`, and the hide
  event fires

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`usePopover` MUST merge `framework/js/components/bubble.js` (211 lines)
and `framework/js/components/popover.js` (294 lines) behind the shim's
signature, wiring both markup contracts inside the root:
1. **Attribute-built bubble** (`[data-vd-bubble]` / `[data-vd-popover]`
without a target attribute): builds a body-appended
`.vd-bubble-content` (`role="dialog"`, `aria-modal="false"`,
`data-placement`) with optional `.vd-bubble-header` + close button when
a title attribute is present, text content by default, and HTML content
only from `data-vd-bubble-html`/`data-vd-popover-html` passed through
`sanitizeHtml` (`allowStyle: false`; SVG only with the allow-svg
attribute). Trigger gets `aria-haspopup="dialog"`, `aria-expanded`,
`aria-controls`; click toggles (opening closes other bubbles);
placement from the placement attribute (default `bottom`) with viewport
clamping; outside-click (capture) and Escape close; `bubble:show` /
`bubble:hide` dispatch from the trigger.
2. **Target-panel popover** (`.vd-popover-trigger` with
`data-vd-popover-target`): resolves the panel by selector, ensures
`.vd-popover-panel` class, id, `role="dialog"`, `aria-modal="false"`;
trigger modes from `data-vd-popover-trigger` (`click`, `hover` with the
80 ms leave grace, `focus` with related-target check; default
`click focus`); placement from `data-vd-popover-placement` (invalid →
`bottom`) with `data-placement` mirroring, viewport clamping, and
overflow flip on resize/scroll unless `data-vd-popover-flip="false"`;
Escape closes the open panel; `popover:show` / `popover:hide` dispatch
from the trigger.
Teardown MUST remove generated bubble panels, restore trigger ARIA, and
detach all document/window listeners this instance installed.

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

### Requirement: use-tabs-rewrite

`useTabs` MUST reach full parity with `framework/js/components/tabs.js`
(317 lines) for tab containers in the root (superseding the old shim's
subset).

#### Scenario: ARIA wiring at mount

- **GIVEN** a `.vd-tabs` container with three links and panes, none active
- **WHEN** the composable mounts
- **THEN** the first tab is activated (`is-active`,
  `aria-selected="true"`, `tabindex="0"`), the others have
  `tabindex="-1"`, and each pane has `role="tabpanel"` labelled by its tab

#### Scenario: attribute-flavored markup wires too

- **GIVEN** an attribute-only container marked `[data-tabs]` whose links are
  `[data-tab]` elements and whose panes are `[data-tab-pane]` elements, none
  active
- **WHEN** the composable mounts and a link is clicked (or arrow-navigated to)
- **THEN** the container wires identically to a `.vd-tabs` container — the
  first tab auto-activates with tablist/tab/tabpanel ARIA and roving
  tabindex, and clicking/arrowing a link activates it and dispatches
  `tab:change`

#### Scenario: arrow navigation wraps and activates

- **GIVEN** focus on the last enabled tab of a horizontal tablist
- **WHEN** ArrowRight is pressed
- **THEN** the first tab receives focus and activation, and `tab:change`
  fires with its `tabId`

#### Scenario: disabled tabs are skipped

- **GIVEN** a middle tab with the `disabled` class
- **WHEN** arrow navigation passes over it
- **THEN** it is never focused or activated

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Container and link resolution MUST accept the donor's **dual
selectors** as a non-breaking superset: `.vd-tabs, [data-tabs]` for the
container scan, the ownership check, and the `show()` container lookup, and
`.vd-tab-link, [data-tab]` for links (`linksOf` and the delegated
click/keydown `closest()` lookup); panes already resolve via
`.vd-tab-pane, [data-tab-pane]`. Class-based markup (`.vd-tabs` /
`.vd-tab-link`) MUST keep wiring exactly as before; attribute-flavored markup
(`[data-tabs]` / `[data-tab]`) now wires too. The behavior is otherwise
unchanged: tablist ARIA (`role="tablist"` on `.vd-tab-list`, `role="tab"` +
`aria-selected` + roving `tabindex` on the tab links, `role="tabpanel"` +
`aria-labelledby` on the panes with generated ids and `aria-controls`
back-links); pane resolution by `data-tab-pane`-attribute, then id, then
index; activation on click (and Enter/Space) skipping `disabled` tabs,
toggling `is-active` on tab and pane and dispatching `tab:change` with
`{ tab, pane, tabId }`; keyboard navigation with ArrowLeft/ArrowRight
(horizontal), ArrowUp/ArrowDown (`.vd-tabs-vertical`), Home/End — moving
focus AND activation with wrap-around, skipping disabled tabs; and
auto-activation of the first tab when none is `is-active` at mount.

### Requirement: use-spotlight-rewrite

`useSpotlight` MUST reproduce `framework/js/components/spotlight.js`
(325 lines): `[data-vd-spotlight]` triggers in the root parse their JSON
steps (invalid JSON → console error, no tour; steps normalized to
`{ target, title, description }` accepting `content` as a description
alias and dropping step entries without a usable target) and start the
tour on click.

#### Scenario: trigger starts a tour

- **GIVEN** a trigger whose `data-vd-spotlight` holds two valid steps
- **WHEN** it is clicked
- **THEN** the overlay and tooltip exist, step 1's target has
  `.vd-spotlight-target`, the counter reads "1 / 2", and `spotlight:step`
  fired

#### Scenario: completing the tour restores state

- **GIVEN** an active two-step tour on its last step
- **WHEN** Done is clicked
- **THEN** overlay, tooltip, and target classes are gone, focus returns to
  the trigger, and `spotlight:end` fired with
  `{ completedSteps: 2, total: 2, completed: true }`

#### Scenario: escape aborts

- **GIVEN** an active tour on step 1 of 3
- **WHEN** Escape is pressed
- **THEN** the tour stops and `spotlight:end` reports
  `completed: false`

#### Scenario: invalid payload is inert

- **GIVEN** a trigger with malformed JSON in `data-vd-spotlight`
- **WHEN** it is clicked
- **THEN** no overlay is created

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The active tour SHALL build a body-appended
`.vd-spotlight-overlay` (`aria-hidden`) and `.vd-spotlight-tooltip`
(`role="dialog"`, `aria-modal="true"`) with per-step title/description
(ids wired to `aria-labelledby`/`aria-describedby`), a footer counter
"i / n", and Back/Skip/Next/Done buttons; the step target gains
`.vd-spotlight-target` and is scrolled into view; the tooltip tracks the
target through scroll/resize and settle frames; Escape and overlay click
stop the tour; starting while active stops the previous tour; stopping
removes all generated DOM and classes, restores focus to the trigger, and
dispatches `spotlight:end` with `{ completedSteps, total, completed }`;
each step dispatches `spotlight:step`. A returned controller
(`start(steps)`, `stop`, `next`, `prev`) SHALL be documented as an
optional extension. Only one tour is active process-wide.

### Requirement: use-dropdown-rewrite

`useDropdown` MUST reproduce `framework/js/components/dropdown.js`
(369 lines) for `.vd-dropdown` containers in the root: toggle ARIA
(`aria-haspopup`, `aria-expanded`) and menu ARIA (`role="menu"`,
`aria-hidden`); click toggling with `is-open` on both container and menu,
opening closes other open dropdowns wired by this instance and focuses the
first non-disabled item; closing restores focus to the toggle;
outside-click closes; keyboard on the toggle.

#### Scenario: open, focus, and ARIA

- **GIVEN** a closed dropdown
- **WHEN** the toggle is clicked
- **THEN** container and menu gain `is-open`, `aria-expanded="true"` /
  `aria-hidden="false"` are set, and the first enabled item is focused

#### Scenario: selection emits and closes

- **GIVEN** an open dropdown with an item carrying `data-value="b"`
- **WHEN** the item is clicked
- **THEN** `dropdown:select` fires with `detail.value === "b"`, the item
  is `is-active`, the menu closes, and the toggle regains focus

#### Scenario: typeahead focuses a match

- **GIVEN** an open dropdown with items "Alpha", "Beta", "Gamma"
- **WHEN** the key `g` is pressed on the toggle
- **THEN** the "Gamma" item receives focus

#### Scenario: escape closes with refocus

- **GIVEN** an open dropdown with an item focused
- **WHEN** Escape is pressed
- **THEN** the dropdown closes and focus returns to the toggle

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`useDropdown` MUST reproduce `framework/js/components/dropdown.js`
(369 lines) for `.vd-dropdown` containers in the root: toggle ARIA
(`aria-haspopup`, `aria-expanded`) and menu ARIA (`role="menu"`,
`aria-hidden`); click toggling with `is-open` on both container and menu,
opening closes other open dropdowns wired by this instance and focuses the
first non-disabled item; closing restores focus to the toggle;
outside-click closes; keyboard on the toggle: Enter/Space/ArrowDown open
(ArrowDown/ArrowUp cycle item focus when open), Home/End jump, Escape
closes with refocus, and printable keys drive a 500 ms typeahead buffer
focusing the first item whose text starts with the buffer; item selection
(click or Enter/Space) marks the item `active`/`is-active`, updates a
button toggle's label to the item text, closes the menu, and dispatches
`dropdown:select` with `{ item, value }` (`data-value` falling back to
text); auto-placement toggling `vd-dropdown-menu-end` / `-start` / `-top`
classes from viewport overflow while respecting explicit
`vd-dropdown-dropup` / `-dropright` / `-dropleft` wrappers. Disabled items
(`.disabled` / `.is-disabled`) MUST be excluded from focus and selection.
A returned controller (`open`/`close`) SHALL be documented as an optional
extension. This requirement is the behavior dependency of `VdMenu`.

### Requirement: use-image-box-rewrite

`useImageBox` MUST reproduce `framework/js/components/image-box.js`
(417 lines): `[data-image-box]` triggers in the root gain
`.vd-image-box-trigger`, click-to-open, `is-broken` marking on image
error, and — for non-button/anchor triggers — `role="button"`,
`tabindex="0"`, an enlarge `aria-label`, and Enter/Space activation.

#### Scenario: open resolves the full-size source

- **GIVEN** an `img[data-image-box]` with `src="thumb.png"` and
  `data-image-box-full-src="full.png"`
- **WHEN** it is clicked
- **THEN** the backdrop is `is-visible` showing `full.png`, body scroll is
  locked, and `imageBox:open` fired with `detail.src` ending in
  `full.png`

#### Scenario: scroll past the threshold dismisses

- **GIVEN** an open image box
- **WHEN** the window scrolls more than 50 px from the opening position
- **THEN** the box closes and focus returns to the trigger

#### Scenario: keyboard access for plain triggers

- **GIVEN** a `div[data-image-box]` trigger
- **WHEN** the composable mounts and Enter is pressed on it
- **THEN** the trigger has `role="button"` and `tabindex="0"`, and the
  box opens

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

A
single shared backdrop (`.vd-image-box-backdrop`, `role="dialog"`,
`aria-modal="true"`, labelled, focusable) with container, image, close
button (`aria-label`), and caption SHALL be lazily created in `body` and
shared across instances (refcounted: removed when the last consumer
unmounts). Opening resolves the source
`data-image-box-full-src` → `data-image-box-src` → `src` → `href`
(warn + abort when none), sets the caption from `data-image-box-caption`
falling back to `alt` (hidden when empty), locks body scroll via
`body-image-box-open` + `--vd-scrollbar-width`, adds `is-visible`, focuses
the backdrop, and dispatches `imageBox:open` with `{ src }`. Closing —
via backdrop/image/close-button click, Escape, or scrolling more than
50 px from the opening scroll position — MUST unlock scroll, restore focus
to the trigger, dispatch `imageBox:close`, and clear the image source
after the transition.

### Requirement: use-draggable-rewrite

`useDraggable` MUST reproduce `framework/js/components/draggable.js`
(819 lines) within the root:
- **Items** (`.vd-draggable` / `[data-draggable]`): ensure
`draggable="true"`, `tabindex="0"`, `role="option"`,
`aria-roledescription`, `aria-grabbed`; dragstart applies `is-dragging`
and `aria-grabbed="true"` and dispatches `draggable:start`; drag
dispatches `draggable:drag`; dragend applies a transient `is-dropped`
(removed after 300 ms), resets `aria-grabbed`, and dispatches
`draggable:end`.

#### Scenario: drag lifecycle classes and events

- **GIVEN** a wired `.vd-draggable-item`
- **WHEN** dragstart then dragend fire on it
- **THEN** `is-dragging` + `aria-grabbed="true"` apply during the drag,
  `draggable:start` and `draggable:end` dispatch, and `is-dropped`
  appears then clears after the drag ends

#### Scenario: container reorder by midpoint

- **GIVEN** a vertical container with items A, B, C and A being dragged
- **WHEN** dragover fires below B's vertical midpoint
- **THEN** A is re-inserted after B in the DOM

#### Scenario: drop zone handshake

- **GIVEN** a `.vd-drop-zone` and an item with `data-draggable="x"`
- **WHEN** dragenter, then drop occur on the zone
- **THEN** `is-drag-over` applies then clears, and `draggable:drop`
  fires with data `"x"`

#### Scenario: keyboard reorder

- **GIVEN** focus on the second of three sibling items
- **WHEN** ArrowUp is pressed
- **THEN** the item moves before the first, keeps focus, and
  `draggable:reorder` fires with direction `up`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Item payload for drops is `data-draggable` falling back
to trimmed text.
- **Containers** (`.vd-draggable-container`,
`.vd-draggable-container-vertical`): `role="listbox"` with a default
`aria-label`; items inside are auto-wired; dragover live-reorders the
dragged item by the sibling-midpoint rule (vertical containers compare
Y, horizontal X), ignoring the (0,0) end-of-drag coordinates.
- **Drop zones** (`.vd-drop-zone`): `role="region"`,
`aria-dropeffect="move"`, default `aria-label`; dragenter adds
`is-drag-over`, dragleave removes it, drop removes it and dispatches
`draggable:drop` with the item's data and drop position.
- **Touch fallback**: touchmove past a small threshold mirrors dragstart
(with `preventDefault` to suppress scrolling), moves a body-level
`.vd-drag-feedback` element with the pointer, live-toggles
`is-drag-over` on the zone under the touch point, and touchend performs
the drop/reorder and cleanup.
- **Keyboard**: Enter/Space activates the item's click action;
ArrowUp/ArrowLeft and ArrowDown/ArrowRight move the item before/after
its draggable sibling, keep focus on it, and dispatch
`draggable:reorder` with the direction; Escape cancels an in-progress
drag state.
Teardown MUST remove this instance's item/container/zone listeners and
the feedback element when no instance remains. `makeDraggable(el, opts)` /
`removeDraggable(el)` SHALL be documented as optional controller
extensions.

### Requirement: use-click-outside

The package root MUST export `useClickOutside`, brought from
`vd2/src/composables/useClickOutside.ts` (50 lines) with its signature
preserved:
`useClickOutside(refs: Ref<HTMLElement | null>[], handler: () => void,
enabled: Ref<boolean>)`.

#### Scenario: outside pointerdown fires the handler

- **GIVEN** an enabled instance watching a panel ref
- **WHEN** a pointerdown lands outside the panel (after the deferred
  attach)
- **THEN** the handler is called once

#### Scenario: an already-true enabled attaches on mount

- **GIVEN** an instance created with `enabled` already `true` at mount
- **WHEN** the deferred attach tick elapses and a pointerdown lands outside all
  refs
- **THEN** the handler is called (the watch ran immediately on mount rather than
  waiting for a false→true transition)

#### Scenario: inside and pre-attach clicks are ignored

- **GIVEN** `enabled` flipping true in response to a click
- **WHEN** that same click finishes, and a later pointerdown lands inside
  one of the refs
- **THEN** the handler is not called in either case

#### Scenario: disable and dispose detach

- **GIVEN** an attached instance
- **WHEN** `enabled` flips false (or the owning scope unmounts)
- **THEN** subsequent outside pointerdowns do not call the handler

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

While `enabled` is true it SHALL listen for
capture-phase `pointerdown` on `document` and invoke `handler` when the
event target is contained by none of the refs; the listener attach MUST
be deferred a tick after `enabled` becomes true (**including when `enabled` is
already true at mount** — the watch runs immediately so an instance created
enabled attaches, not only on a false→true transition), so the activating click
cannot immediately self-close, and it MUST detach when `enabled` flips
false and on scope disposal. The composable MUST be SSR-safe (no document
access when `enabled` is false or off-client).

### Requirement: use-doc-search

The package root MUST export `useDocSearch`, porting the behavior core of
`framework/js/components/doc-search.js` (1016 lines) as a data-driven
composable (DOM-scan index building is intentionally dropped): it accepts
a document collection (`{ id, title, content?, category?, keywords?,
href? }[]`, statically or as a ref) plus the donor's behavior options
with the donor defaults — `minQueryLength: 2`, `maxResults: 10`,
`debounceMs: 150`, `highlightTag.

#### Scenario: ranking and cap

- **GIVEN** documents where the query matches one title, one keyword set,
  and many bodies, with `maxResults: 3`
- **WHEN** the search settles
- **THEN** at most 3 results return, ordered title match first, keyword
  match second

#### Scenario: short queries do not search

- **GIVEN** `minQueryLength: 2`
- **WHEN** the query is a single character
- **THEN** `results` is empty and `isOpen` is false

#### Scenario: highlight is escaped

- **GIVEN** a document whose title contains `<b>` literally and a
  matching query
- **WHEN** the highlighted title is produced
- **THEN** the `<b>` renders as escaped text and only the configured
  highlight tag wraps the match

#### Scenario: metadata-only match yields a sensible excerpt

- **GIVEN** a document with a matching title and no `content`, matched by
  its title, and a second document matched by title whose short body does not
  contain the query term
- **WHEN** the search settles
- **THEN** the first result's excerpt is an empty string (no stray `"..."`)
  while the result still renders its title and category, and the second
  result's excerpt is its body text returned intact without a trailing
  ellipsis

#### Scenario: long non-matching body truncates with an ellipsis

- **GIVEN** a document matched by title whose body is longer than
  `EXCERPT_LENGTH` and contains no query term
- **WHEN** the search settles
- **THEN** the result's excerpt is the leading `EXCERPT_LENGTH` characters of
  the body followed by a trailing ellipsis

#### Scenario: keyboard shortcut focuses the input

- **GIVEN** a mounted instance with `keyboardShortcut: true`
- **WHEN** Cmd/Ctrl+K is pressed anywhere in the document
- **THEN** the bound input receives focus and the default is prevented

#### Scenario: unmount detaches global listeners

- **GIVEN** a mounted instance
- **WHEN** it unmounts
- **THEN** Cmd/Ctrl+K no longer focuses anything and no document
  listeners from the instance remain

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The package root MUST export `useDocSearch`, porting the behavior core of
`framework/js/components/doc-search.js` (1016 lines) as a data-driven
composable (DOM-scan index building is intentionally dropped): it accepts
a document collection (`{ id, title, content?, category?, keywords?,
href? }[]`, statically or as a ref) plus the donor's behavior options
with the donor defaults — `minQueryLength: 2`, `maxResults: 10`,
`debounceMs: 150`, `highlightTag: "mark"` (validated against a safe-tag
whitelist), `keyboardShortcut: true` (Cmd/Ctrl+K focuses the bound
input). It SHALL expose reactive `query`, `results`, `isOpen`, and
`activeIndex`, and methods `search`, `open`, `close`, `navigate`,
`select`. Search MUST debounce input, ignore queries shorter than
`minQueryLength`, rank title matches above keyword matches above content
matches, cap at `maxResults`, and highlight matches with HTML-escaped
source text. Excerpting MUST align with the donor's `getExcerpt`: when a
query term appears in the body, the excerpt is a window around the first
content match. When no query term appears in the body — the metadata-only
case where a document matched on title / category / keyword only, **including
a document supplied with no `content` at all** — the excerpt SHALL be the
leading window of the body (`content.substring(0, EXCERPT_LENGTH)`) with a
trailing ellipsis appended only when the body exceeds `EXCERPT_LENGTH`, and
an empty (or whitespace-only) body SHALL yield an empty excerpt. The branch
MUST NOT emit the donor's degenerate bare `"..."` for an empty body, nor any
broken/stray-ellipsis fragment. Keyboard behavior on the bound input:
ArrowDown/ArrowUp move `activeIndex` (wrapping), Enter selects the active
result, Escape closes. The global shortcut listener MUST attach on mount and
detach on unmount.

### Requirement: use-lazy-load

The package root MUST export `useLazyLoad`, porting
`framework/js/components/lazy-load.js` (425 lines) at both donor levels.
Low level: `observe(el, callback, { threshold?, rootMargin? })` fires the
callback once when the element first intersects and auto-unobserves;
`unobserve(el)` cancels; environments without IntersectionObserver fire
the callback immediately.

#### Scenario: observe fires once

- **GIVEN** an observed element
- **WHEN** it intersects twice
- **THEN** the callback ran exactly once and the element is no longer
  observed

#### Scenario: section load lifecycle

- **GIVEN** a container wired to a relative URL with the skeleton
  placeholder and a mocked 200 response
- **WHEN** it intersects
- **THEN** `lazysection:loading` fires, the skeleton renders, and after
  the fetch resolves the sanitized HTML replaces it and
  `lazysection:loaded` fires

#### Scenario: unsafe URL and fetch failure

- **GIVEN** a `javascript:` URL in one container and a rejecting fetch in
  another
- **WHEN** loading is attempted
- **THEN** neither injects content, both dispatch `lazysection:error`,
  and the failure container shows the error alert

#### Scenario: injected content is sanitized

- **GIVEN** a fetched section containing a `<script>` and an inline event
  handler attribute
- **WHEN** injection completes
- **THEN** neither the script element nor the handler attribute exists in
  the container

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

High level:
`loadSection(url, container, { placeholder?, threshold?, rootMargin?,
onLoaded?, onError? })` renders the placeholder (`"skeleton"` default or
`"spinner"`, using the shipped skeleton/spinner classes; a custom HTML
string is sanitized before injection), rejects non-https/non-relative
URLs, fetches on first intersection with a 10-second abort timeout,
injects the response through the existing `utils/sanitizeHtml`, and
dispatches `lazysection:loading` / `lazysection:loaded` /
`lazysection:error` (bubbling) on the container, rendering an inline
error alert on failure. Root-scoped attribute wiring MUST be supported:
`useLazyLoad(root)` wires `[data-vd-lazy]` elements inside the root using
`data-vd-lazy` (URL) and `data-vd-lazy-placeholder`. All observers and
timers MUST be released on scope disposal.

### Requirement: use-grid

The package root MUST export `useGrid` and `setGridSystem`, porting
`framework/js/components/grid.js` (290 lines). `useGrid(container,
{ mode? })` SHALL manage one container: initial mode from the option or
the container's `data-layout-mode` (default `standard`); applying a mode
toggles `vd-grid-standard`/`vd-grid-fibonacci`, keeps `data-layout-mode`
and the region `aria-label` ("Grid layout: <mode> mode") in sync,
dispatches `grid.

#### Scenario: toggle round-trip

- **GIVEN** a container managed by `useGrid` in `standard` mode
- **WHEN** `toggle()` runs
- **THEN** the container has `vd-grid-fibonacci`,
  `data-layout-mode="fibonacci"`, the updated `aria-label`, reactive
  `mode` reads `fibonacci`, and `grid:modechange` fired with that mode

#### Scenario: fallback columns without :has()

- **GIVEN** a fibonacci-mode container in an environment reporting no
  `:has()` support, with a three-column row
- **WHEN** the mode applies
- **THEN** the row's inline `grid-template-columns` is `2fr 3fr 5fr`, and
  switching back to standard clears it

#### Scenario: document default via data-grid

- **GIVEN** a client environment
- **WHEN** `setGridSystem("fibonacci")` then `setGridSystem("standard")`
  run
- **THEN** `<html>` gains then loses `data-grid="fibonacci"`, and
  nothing is written to localStorage

#### Scenario: explicit container beats the document default

- **GIVEN** `data-grid="fibonacci"` on `<html>` and a
  `.vd-grid-standard` container
- **WHEN** the stylesheet is applied
- **THEN** rows inside the standard container use the 12-column template
  while outside rows use the Fibonacci template

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The package root MUST export `useGrid` and `setGridSystem`, porting
`framework/js/components/grid.js` (290 lines). `useGrid(container,
{ mode? })` SHALL manage one container: initial mode from the option or
the container's `data-layout-mode` (default `standard`); applying a mode
toggles `vd-grid-standard`/`vd-grid-fibonacci`, keeps `data-layout-mode`
and the region `aria-label` ("Grid layout: <mode> mode") in sync,
dispatches `grid:modechange` with `{ container, mode }`, and — in
browsers without `:has()` support — applies the donor's inline
`grid-template-columns` Fibonacci fallback per row child count (1fr;
1fr 1.618fr; 2fr 3fr 5fr; 1fr 2fr 3fr 5fr; equal columns beyond four),
clearing inline styles when returning to standard. It SHALL return a
reactive `mode` plus `toggle()` and `setMode(mode)` (invalid modes
ignored), and unmount MUST remove the applied classes, attribute
bookkeeping, and inline fallbacks. `setGridSystem(mode)` SHALL stamp the
document-level default by setting `data-grid="fibonacci"` on `<html>` (or
removing `data-grid` for `standard`), MUST be client-guarded and
non-persisting, and is backed by `[data-grid="fibonacci"]` rules in
`css/core/grid.css` that apply the Fibonacci templates to `.vd-row`s not
inside an explicit `.vd-grid-standard` container (closest explicit
container wins).

### Requirement: keyboard-nav-lifecycle

`useKeyboardNav(container, options)` MUST attach its `keydown` listener inside
`onMounted` — so the resolved `container` element (populated only after mount)
receives it — capture that resolved element, and remove the exact same
listener from it in `onUnmounted`. No listener SHALL be attached synchronously
during `setup()` (where the template ref is still `null`), and no listener
SHALL survive unmount. The composable MUST remain SSR-safe (no `window`/DOM
access when `window` is undefined).

#### Scenario: arrow navigation works after mount

- **GIVEN** a mounted host whose `container` ref binds a list of items and was
  `null` when `useKeyboardNav` was called in `setup()`
- **WHEN** ArrowDown is dispatched on the container element
- **THEN** `activeIndex` advances and DOM focus moves to the next item,
  proving the listener attached on mount rather than at call time

#### Scenario: listener is removed on unmount

- **GIVEN** a mounted host using `useKeyboardNav`
- **WHEN** the host unmounts
- **THEN** the container's `removeEventListener("keydown", ...)` is called with
  the same handler, and dispatching a further key on the (now-detached)
  element does not change `activeIndex`

### Requirement: timepicker-keyboard-selection

`useTimepicker` MUST make the time listbox keyboard-operable from the (read-only)
input, mirroring `useSuggest`.

#### Scenario: Arrow keys highlight and Enter selects

- **GIVEN** a focused, open timepicker in 24h/60-min format
- **WHEN** ArrowDown is pressed twice and Enter is pressed
- **THEN** the second option (`01:00`) is highlighted with the input's
  `aria-activedescendant` pointing at it, and Enter sets the input value to
  `01:00`, fires `timepicker:select` with `{ time: "01:00", hours: 1,
  minutes: 0 }`, and closes the popup

#### Scenario: closing clears roving state

- **GIVEN** an open timepicker with a highlighted option
- **WHEN** the popup closes (selection or Escape)
- **THEN** the input has no `aria-activedescendant` and no item carries
  `is-highlighted`

#### Scenario: keyboard wiring is torn down on unmount

- **GIVEN** a mounted host using `useTimepicker`
- **WHEN** the host unmounts
- **THEN** the input's keydown handler is removed and the body-appended popup
  is detached

#### Scenario: Full contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

`useTimepicker` MUST make the time listbox keyboard-operable from the (read-only)
input, mirroring `useSuggest`: while the popup is open, ArrowDown/ArrowUp SHALL
move a roving highlight across the `.vd-timepicker-item`s — adding
`is-highlighted` to the highlighted item, setting the input's
`aria-activedescendant` to that item's id, and scrolling it into view — and
Enter SHALL select the highlighted option through the same per-item selection
logic used for clicks (setting the value, marking `is-selected`/`aria-selected`,
closing, and dispatching `timepicker:select` with `{ time, hours, minutes }`
plus `change`). ArrowDown while closed SHALL open the popup; Escape SHALL close
it. The input MUST expose `aria-controls` referencing the popup listbox, and
closing MUST clear the roving state (`aria-activedescendant` and
`is-highlighted`). All new listeners MUST be removed on unmount.

### Requirement: html-sanitizer

The package root MUST export `sanitizeHtml(input, options?)` — a
dependency-free whitelist sanitizer and the library's only XSS guard for
raw-HTML sinks (consumed by `usePopover`, `useTooltips`, `useLazyLoad`). It
SHALL flatten any non-allow-listed element to its text content, keep only
`http`/`https`/`mailto` on `<a href>` (removing `target`/`rel`), and strip
event-handler and unknown attributes.

#### Scenario: unknown tags and handlers flatten to text

- **GIVEN** input `"<b>hi</b><script>alert(1)</script>"` and
  `'<img src="x" onerror="steal()">after'`
- **WHEN** `sanitizeHtml` runs with default options
- **THEN** the `<b>` is kept, the `<script>` and `<img>` elements are gone (the
  script's text survives as inert text, the img flattens away), and no
  `onerror` attribute remains

#### Scenario: href protocols are filtered case-insensitively

- **GIVEN** anchors with `href` values `https://ex.com`, `mailto:a@b.com`,
  `javascript:alert(1)`, `data:text/html,<x>`, and `JaVaScRiPt:alert(1)`
- **WHEN** `sanitizeHtml` runs
- **THEN** the http/https/mailto hrefs survive and the javascript/data/mixed-case
  hrefs are removed while the anchor element and its text are kept

#### Scenario: allow-listed SVG survives under allowSvg

- **GIVEN** an `<svg viewBox=… onload=…>` containing a `<circle onclick=…>`, a
  `<path d=…>`, and a `<foreignObject>`
- **WHEN** `sanitizeHtml(input, { allowSvg: true })` runs
- **THEN** the `<svg>`, `<circle>`, and `<path>` (with `viewBox`/`d`) are kept,
  and `onload`/`onclick` and `<foreignObject>` are dropped; without `allowSvg`
  the whole SVG flattens to text (no `<circle>` survives)

#### Scenario: allowStyle scrubs dangerous CSS

- **GIVEN** `'<div style="color:red">'`, `'<div style="background:url(...)">'`,
  and `'<div style="position:fixed">'`
- **WHEN** `sanitizeHtml(input, { allowStyle: true })` runs
- **THEN** the safe `color:red` style is kept while the `url(...)` and
  `position:fixed` styles are dropped; with the default `allowStyle: false` the
  `style` attribute is always removed

#### Scenario: SSR fails closed to escaped text

- **GIVEN** a non-DOM environment where `DOMParser` is undefined
- **WHEN** `sanitizeHtml('<b>hi</b><img onerror="a()">')` runs
- **THEN** the result is HTML-escaped text (`&lt;b&gt;…`) with no live markup

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The tag and attribute allowlists MUST be
matched **case-insensitively** so allow-listed SVG survives under
`allowSvg: true` — an HTML-mode `DOMParser` yields lowercase SVG node names, so
`<svg>`/`<circle>`/`<path>` and their safe geometry attributes (`d`, `viewBox`,
`cx`, `cy`, `r`, …) SHALL be kept while `<foreignObject>` and event handlers are
dropped. `allowStyle` MUST default to `false`; when `true` it is a permit with a
minimal CSS blocklist scrub only — the whole `style` attribute is dropped when
its value contains `url(`, `expression(`, or `position: fixed|sticky` — and it
MUST NOT be treated as a full CSS sanitizer. In a non-DOM (SSR) environment,
where `DOMParser` is undefined, the function MUST fail closed and return
HTML-escaped text.

### Requirement: stepper-mount-quiet

`useStepper` MUST apply the derived initial step (from the first `.is-active`
item, defaulting to index 0) on mount WITHOUT dispatching `stepper:change` —
applying the starting step is not a user-visible change (its `current` would
equal `previous`), so no event SHALL fire until an actual navigation
(`next`/`prev`/`setStep`, or a click / Enter / Space on a
`.vd-stepper-clickable` item).

#### Scenario: no stepper:change on mount

- **GIVEN** a `.vd-stepper` whose second item carries `.is-active`
- **WHEN** the composable mounts
- **THEN** no `stepper:change` event is dispatched, yet the first item is
  `.is-completed`, the second is `.is-active` with `aria-current="step"`

#### Scenario: navigation still dispatches

- **GIVEN** a mounted stepper
- **WHEN** `next()` (or a click on a clickable item) advances the step
- **THEN** `stepper:change` fires with `{ current, previous, total }`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

The initial paint MUST still mark
`.is-completed`/`.is-active` and set `aria-current="step"` on the active item.

### Requirement: use-tooltips-show-delay

`useTooltips` MUST accept an optional second argument
`{ showDelay?: number }`. When `showDelay` is a positive number, a tooltip
SHALL appear only after the pointer or focus has rested on the trigger for
that many milliseconds; when it is absent or `0`, the tooltip SHALL appear
synchronously (the 1.6.0 behavior). A per-trigger `data-tooltip-delay`
attribute (non-negative integer milliseconds) MUST override the option for
that trigger.

#### Scenario: delayed show

- **GIVEN** a harness calling `useTooltips(root, { showDelay: 500 })` over a
  `[data-tooltip]` trigger
- **WHEN** the pointer enters the trigger and 400ms elapse
- **THEN** no `.vd-tooltip` exists
- **AND WHEN** a further 200ms elapse
- **THEN** a `.vd-tooltip` exists

#### Scenario: pending show is cancelled

- **GIVEN** the same harness with the pointer resting on the trigger for 200ms
- **WHEN** the pointer leaves and the full delay elapses
- **THEN** no `.vd-tooltip` is ever painted

#### Scenario: per-trigger delay overrides the option

- **GIVEN** a harness with `showDelay: 500` and a trigger carrying
  `data-tooltip-delay="0"`
- **WHEN** the pointer enters that trigger
- **THEN** a `.vd-tooltip` exists without advancing timers

#### Scenario: triggers added after mount are wired

- **GIVEN** a mounted harness whose root gains a new `[data-tooltip]` child
- **WHEN** the pointer enters the new child and the delay elapses
- **THEN** a `.vd-tooltip` exists with that child's text

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

A pending show MUST be cancelled when the pointer leaves or focus moves off
the trigger before the delay elapses, and on unmount, so a fast in-and-out
never paints a tooltip.
`useTooltips` MUST rescan its root for `[data-tooltip]` / `[data-tooltip-html]`
triggers via `MutationObserver` (`childList`, `subtree`, and the
`data-tooltip` / `data-tooltip-html` / `data-tooltip-delay` attribute filter),
so triggers added or relabelled after mount are wired. Rescans MUST be
idempotent — an already-wired trigger MUST NOT receive duplicate listeners —
and every listener plus the observer MUST be detached on unmount. The observer
MUST be guarded so SSR and jsdom-free environments do not throw.

### Requirement: image-box-gallery-and-theme-bridge

`useImageBox` MUST return `{ open, close, next, prev, refresh }`.

#### Scenario: grouped gallery steps without leaving the group

- **GIVEN** two triggers with `data-image-box-group="g"` and one with another group
- **WHEN** the first grouped trigger opens and ArrowRight is pressed
- **THEN** the lightbox shows the second grouped image and the counter reads `2 / 2`

#### Scenario: dark class follows the bridged mode

- **GIVEN** `useThemeBridge` with `syncDarkClass: true` and mode `dark`
- **WHEN** the host mounts and the mode changes to `light`
- **THEN** `html` gains then loses class `dark`, and `data-theme` matches

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

It MUST keep
an author-supplied `aria-label`, trap Tab inside the open dialog via
`useFocusTrap` without stealing the initial backdrop focus, and step triggers
that share a root and `data-image-box-group` with previous/next controls,
arrow keys, and `imageBox:change` detail `{ index, total, src, trigger }`.
`refresh()` MUST wire `[data-image-box]` nodes added after mount.
`useThemeBridge(mode, { syncDarkClass: true })` MUST mirror the resolved scheme
onto `document.documentElement` class `dark`, including `system` following
`prefers-color-scheme`.

### Requirement: use-dock-brand-spin

The package MUST export `useDockBrandSpin(dockEl, enabled)`. When enabled, a
`.vd-dock-brand-spin` mark inside the dock spins on hover, focus, and while
`.is-morphing` is present, then settles toward an upright angle. Reduced motion
MUST snap the angle to `0deg` instead of animating.

#### Scenario: reduced motion snaps upright

- **GIVEN** a brand spin element
- **WHEN** `settleDockBrandSpin(spin, true)` runs
- **THEN** `--vd-dock-brand-angle` is `0deg`

### Requirement: use-dock-orientation

The package root MUST export `useDockOrientation`: an instance-scoped morph
state machine. Each call SHALL create its own `orientation`, `visualPhase`,
`isMorphing`, `isNarrow`, and `placement` refs.

#### Scenario: square waypoint

- **GIVEN** a wide viewport and no reduced motion
- **WHEN** `playTo("vertical")` is called from horizontal rest
- **THEN** `visualPhase` is `"square"` and `isMorphing` is true until 480ms
  elapse, after which `orientation` and `visualPhase` are `"vertical"`

#### Scenario: instance isolation

- **GIVEN** two `useDockOrientation` instances
- **WHEN** the first plays to `"vertical"`
- **THEN** the second SHALL remain `"horizontal"`

#### Scenario: reduced motion snaps

- **GIVEN** `prefers-reduced-motion: reduce`
- **WHEN** `playTo("vertical")` is called
- **THEN** `orientation` and `visualPhase` SHALL become `"vertical"`
  immediately and `isMorphing` SHALL be false

#### Scenario: narrow forces horizontal

- **GIVEN** `matchMedia("(max-width: 520px)")` matches
- **WHEN** `playTo("vertical")` is called
- **THEN** orientation SHALL stay or become `"horizontal"`

#### Scenario: persist uses the theme prefix

- **GIVEN** `persist: true` and `getStoragePrefix()` of `"app-"`
- **WHEN** orientation becomes `"vertical"`
- **THEN** `localStorage` SHALL contain `app-dock-orient` = `"left"`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Two concurrent instances MUST NOT share
those refs.
`playTo(target)` SHALL: force horizontal and return when narrow; ignore the
call while `isMorphing`; no-op (aside from optional persist write) when
already at the target rest; snap when `prefers-reduced-motion: reduce`;
otherwise set `visualPhase` to `square` for 480ms, then set `visualPhase`
and `orientation` to `target` and clear `isMorphing` after 720ms.
`toggle` SHALL play to the paired placement (`bottom` ↔ `left`, `top` ↔
`right`) when toggle is allowed.
Options: `narrowQuery` (default `(max-width: 520px)`), `persist` (default
false), `storageKey`, `initial` (default `"horizontal"` → placement
`"bottom"`), `initialPlacement`. When `persist` is
true the storage key SHALL be `getStoragePrefix() + "dock-orient"` unless
`storageKey` is set. Persist SHALL write the placement string (`bottom` |
`top` | `left` | `right`) and MUST still restore legacy `"horizontal"` /
`"vertical"` values as `"bottom"` / `"left"`. Restore from storage happens in
`onMounted` with no animation. Browser access MUST NOT run at setup.
`dockClasses` SHALL map `visualPhase` / `isMorphing` / `placement` to
`is-horizontal`, `is-square`, `is-vertical`, `is-morphing`, and
`vd-dock-edge-{placement}`.
Narrow viewports MUST force the pair's horizontal edge (`left` → `bottom`,
`right` → `top`) without writing storage. Widening MUST restore the last
chosen or stored edge.

### Requirement: use-table-state-export

`useTableState` MUST be a named export from the package root alongside the
other composables, with the behaviour specified under the `data-table`
capability.

#### Scenario: root export

- **GIVEN** the built package
- **WHEN** named exports are enumerated
- **THEN** `useTableState` SHALL be present

### Requirement: glass-scroll-activation-css-contract

`useGlass` MAY continue to toggle `.is-glass-active` on `[data-glass-scroll]`
elements via IntersectionObserver. The accompanying CSS contract MUST treat
backdrop blur as an instantaneous enable/disable when active state flips;
composables MUST NOT depend on animating `backdrop-filter` for the scroll
reveal effect.

#### Scenario: useGlass still toggles is-glass-active

- **GIVEN** a mounted `useGlass` root containing `[data-glass-scroll]`
- **WHEN** the observed element intersects
- **THEN** `.is-glass-active` is applied without requiring backdrop-filter
  transitions

### Requirement: use-surface-focal-drift

The package root MUST export `useSurface`. It MUST observe `[data-surface-drift]` and `[data-surface-parallax]` under the root ref, and it MUST NOT touch browser APIs at import time.

#### Scenario: reduced motion skips enhancement

- **GIVEN** `prefers-reduced-motion: reduce`
- **WHEN** a component calls `useSurface` on a root that contains `[data-surface-drift]`
- **THEN** no intersection observer is created and focal custom properties are not written

#### Scenario: visible drift updates focal tokens

- **GIVEN** a mounted `useSurface` root and a visible `[data-surface-drift]` element
- **WHEN** an animation frame runs
- **THEN** `--vd-surface-focal-x` and `--vd-surface-focal-y` match `61.8 + sin(t) * amplitude` and `38.2 + cos(t / φ) * amplitude`
- **AND** the alt properties are `100` minus those values

#### Scenario: parallax offset clears on leave

- **GIVEN** a visible `[data-surface-parallax]` element without drift
- **WHEN** the pointer is at the right edge and then leaves
- **THEN** focal x is `65.80%` at the edge and `61.80%` after leave

#### Scenario: unmount tears down

- **GIVEN** a mounted `useSurface` that started an observer and a frame
- **WHEN** the component unmounts
- **THEN** the observer is disconnected and the animation frame is cancelled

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

### Requirement: use-chat

vd3 SHALL provide `useChat(options)`, a headless, transport-agnostic chat state machine. `options.transport` SHALL be a function `(messages: ChatMessage[], ctx: ChatTransportContext) => void | Promise<void>` where `ctx` exposes `signal: AbortSignal`, `onDelta(text: string)`, `onPart(part: ChatPart)`, and `onFinish()`.

#### Scenario: full send lifecycle

- **GIVEN** `useChat` with a transport that calls `onDelta("Hello")` then
  `onDelta(" world")` and returns
- **WHEN** `await send("Hi")` runs
- **THEN** `messages` SHALL contain the user message and one assistant message
  whose text part reads "Hello world"
- **AND** the final `status` SHALL be `"ready"`


### Requirement: use-chat-2

The returned object SHALL expose `messages` (ref of `ChatMessage[]`), `status` (ref of `ChatStatus`), `error` (ref of `Error | null`), `send(input: string | { parts: ChatPart[] })`, `stop()`, `regenerate()`, `setMessages(messages)`, `clear()`, and `remove(id)`.

#### Scenario: status transitions

- **GIVEN** a transport that records `status` whenever `onDelta` fires
- **WHEN** `send("Hi")` is in flight
- **THEN** the status at transport start SHALL be `"streaming"`


### Requirement: use-chat-3

`send()` SHALL append a user message, set status `submitted`, append an empty assistant message, set status `streaming`, and invoke the transport with the message list; `ctx.onDelta` SHALL append text to the assistant message's last text part (creating one if needed), `ctx.onPart` SHALL append parts, and transport completion SHALL set status `ready`.

#### Scenario: stop aborts cleanly

- **GIVEN** a transport that never resolves unless its signal aborts
- **WHEN** `stop()` is called mid-flight
- **THEN** the transport SHALL observe `signal.aborted === true`
- **AND** the final status SHALL be `"ready"` with `error` null


### Requirement: use-chat-4

A rejected transport or thrown error SHALL set status `error`, store the error in `error`, and call `options.onError`. `stop()` SHALL abort the transport via the `AbortSignal`; aborts SHALL settle to status `ready` without setting `error`. `regenerate()` SHALL remove trailing assistant messages back to the last user message and resend that user turn.

#### Scenario: transport failure sets error status

- **GIVEN** a transport that throws
- **WHEN** `send("Hi")` runs
- **THEN** `status` SHALL be `"error"`, `error` SHALL hold the thrown error, and
  `onError` SHALL have been called


### Requirement: use-chat-5

The transport and abort controller SHALL be held in plain closure variables, never inside Vue reactive proxies.

#### Scenario: regenerate resends the last user turn

- **GIVEN** a completed conversation of user/assistant messages
- **WHEN** `regenerate()` runs
- **THEN** the trailing assistant message SHALL be replaced by a new assistant
  message from a fresh transport call containing the same last user text


### Requirement: use-chat-window

vd3 SHALL provide `useChatWindow(options)` driving a draggable, resizable floating chat window. `options` SHALL accept `getBox()` returning the current `ChatWindowBox`, `onPos(pos)`, `onSize(size)`, and an optional `viewport()` (default `window.innerWidth/innerHeight`). It SHALL return `startDrag(event)`, `startResize(dir, event)`, and `handleKeydown(event)` (arrows resize by 24px, Shift by 48px).

#### Scenario: drag emits clamped positions

- **GIVEN** `getBox()` returning `{ x: 100, y: 100, width: 420, height: 580 }`
  in a 1280×800 viewport
- **WHEN** `startDrag` begins and a `pointermove` of dx=-500, dy=-500 occurs
- **THEN** `onPos` SHALL have been called with x=8, y=8 (viewport margin)


### Requirement: use-chat-window-2

Pointer handlers SHALL listen on `window` for `pointermove` / `pointerup` / `pointercancel` and remove them on release; all emitted geometry SHALL pass through `clampChatWindowPoint` / `clampChatWindowSize` / `resizeChatWindowBox` from `src/chat/window.ts`.

#### Scenario: east resize grows width within bounds

- **GIVEN** the same box
- **WHEN** `startResize("se", …)` moves by dx=200, dy=100
- **THEN** `onSize` SHALL emit `{ width: 620, height: 680 }`
- **AND WHEN** dragged beyond the viewport
- **THEN** the size SHALL be clamped to viewport minus margin

#### Scenario: keyboard step sizes

- **GIVEN** `handleKeydown` with ArrowRight
- **THEN** width SHALL grow by 24
- **AND WHEN** ArrowRight with Shift
- **THEN** width SHALL grow by 48


