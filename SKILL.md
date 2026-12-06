---
name: vanduo-vd3
description: Use when building, styling, or debugging Vue 3 applications with @vanduo-oss/vd3 (v2.0.0+) — standalone Fibonacci color system, 85 components, 47 composables, Seemore Glass, 14 surfaces, motion tokens, and golden layouts.
---

# `@vanduo-oss/vd3` v2.0.0 — Agent Skill Index

`@vanduo-oss/vd3` is a 100% first-party Vue 3 Composition API design system (`vue >= 3.3` peer dependency only). Every component and composable has a dedicated granular skill file under `skills/` with compiler-extracted TypeScript API signatures and a matching plain-Markdown page on `vd3.vanduo.dev`.

Full documentation indexes for agents:
- Compact site map: https://vd3.vanduo.dev/llms.txt
- Combined corpus: https://vd3.vanduo.dev/llms-full.txt

## Installation & Entrypoints

```ts
import "@vanduo-oss/vd3/css";
import { VdButton, VdGoldenSection, useToast } from "@vanduo-oss/vd3";
import { highlightCode } from "@vanduo-oss/vd3/highlight";
```

- `"."` — 85 Vue components, 47 composables, theme/icon-pack/palette runtime APIs, and `tokens` metadata.
- `"./css"` — Full compiled CSS bundle (`dist/vd3.min.css`, layered tokens + components + surfaces + glass).
- `"./highlight"` — Lightweight syntax highlighter (`highlightCode`, `highlight`).
- `"./tokens.json"` — DTCG design tokens JSON.

## Core Architecture & 2.0.0 Guarantees

1. **Zero third-party assets or runtime dependencies**: No Open Color (`--vd-oc-*`), no bundled icon fonts, no third-party license files. Built-in defaults are Fibonacci colors (`DEFAULTS.PALETTE = "fibonacci"`, `--vd-fib-*`) and first-party inline SVGs (`BUILTIN_ICON_PACK`).
2. **Pluggable host customization**: Extend palettes via `paletteOptions` / `setPaletteOptions()` (`[data-palette="..."]`), icon packs via `iconPackOptions` / `setIconPackOptions()` / `setIconPack()`, and host typography via `--vd-font-*` and `data-font`.
3. **SSR-safe & no Pinia**: All DOM/storage access runs inside `onMounted` and cleans up via `onScopeDispose`. `useToast` and `useThemePreference` are module-scoped `reactive()` singletons.
4. **Root styling contract**: Classes use `.vd-*`, custom properties use `--vd-*`, theme state lives on `document.documentElement` via `data-theme`, `data-palette`, `data-primary`, `data-neutral`, `data-radius`, `data-font`, and `data-motion`, and persisted preferences use `vanduo-*` `localStorage` keys.
5. **Motion & accessibility**: Honor `--vd-duration-*` (`55ms`–`987ms`), `prefers-reduced-motion`, `data-motion="reduce|off"`, and keyboard/ARIA contracts documented per skill.

## Verification Rules

- Read the specific `skills/components/*.md` or `skills/composables/*.md` file (or `.md` docs route) before using unfamiliar props, slots, emits, or options.
- After editing `@vanduo-oss/vd3` usage or upgrading packages, verify with `tsc`/`vue-tsc` and your production build; never use deprecated v1 expanding-cards, liquid-gradient, or Open Color names (use `VdFlexDeck`/`useFlexDeck`, `useWaterField`, and Fibonacci `--vd-fib-*` instead).
- Keep `skills/` synchronized with `dist/*.d.ts` via `pnpm run skills:generate` and `pnpm run test:skills`.

## Recipes

| Recipe | Summary | Skill Guide | Runnable SFC |
| :--- | :--- | :--- | :--- |
| Golden Sections | Row & tile golden-ratio cards, bento spiral layouts | [golden-sections.md](skills/recipes/golden-sections.md) | [golden-section-row.vue](recipes/golden-section-row.vue), [golden-bento.vue](recipes/golden-bento.vue) |
| Modal + Toast | Accessible dialog confirmation triggering `useToast()` | [modal-toast.md](skills/recipes/modal-toast.md) | [modal-toast.vue](recipes/modal-toast.vue) |
| Tooltips | Triggered & directional tooltips with keyboard focus | [tooltip.md](skills/recipes/tooltip.md) | [tooltip.vue](recipes/tooltip.vue) |
| AI Chat | `useChat` + `VdChat`/`VdChatMessages`/`VdChatPrompt` with a mock streaming transport | [ai-chat.md](skills/recipes/ai-chat.md) | [ai-chat.vue](recipes/ai-chat.vue) |

## Components Index (85)

| Export | Skill File | Agent Docs (`.md`) |
| :--- | :--- | :--- |
| `VdAccordion` | [vd-accordion.md](skills/components/vd-accordion.md) | https://vd3.vanduo.dev/components/accordion.md |
| `VdAlert` | [vd-alert.md](skills/components/vd-alert.md) | https://vd3.vanduo.dev/components/alert.md |
| `VdAuthCard` | [vd-auth-card.md](skills/components/vd-auth-card.md) | https://vd3.vanduo.dev/components/login.md |
| `VdAvatar` | [vd-avatar.md](skills/components/vd-avatar.md) | https://vd3.vanduo.dev/components/avatar.md |
| `VdBadge` | [vd-badge.md](skills/components/vd-badge.md) | https://vd3.vanduo.dev/components/badge.md |
| `VdBox` | [vd-box.md](skills/components/vd-box.md) | https://vd3.vanduo.dev/components/primitives.md |
| `VdBreadcrumb` | [vd-breadcrumb.md](skills/components/vd-breadcrumb.md) | https://vd3.vanduo.dev/components/breadcrumb.md |
| `VdButton` | [vd-button.md](skills/components/vd-button.md) | https://vd3.vanduo.dev/components/button.md |
| `VdButtonGroup` | [vd-button-group.md](skills/components/vd-button-group.md) | https://vd3.vanduo.dev/components/button-groups.md |
| `VdCard` | [vd-card.md](skills/components/vd-card.md) | https://vd3.vanduo.dev/components/card.md |
| `VdChat` | [vd-chat.md](skills/components/vd-chat.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdChatAttachment` | [vd-chat-attachment.md](skills/components/vd-chat-attachment.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdChatMessage` | [vd-chat-message.md](skills/components/vd-chat-message.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdChatMessages` | [vd-chat-messages.md](skills/components/vd-chat-messages.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdChatPalette` | [vd-chat-palette.md](skills/components/vd-chat-palette.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdChatPrompt` | [vd-chat-prompt.md](skills/components/vd-chat-prompt.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdChatPromptSubmit` | [vd-chat-prompt-submit.md](skills/components/vd-chat-prompt-submit.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdChatReasoning` | [vd-chat-reasoning.md](skills/components/vd-chat-reasoning.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdChatShimmer` | [vd-chat-shimmer.md](skills/components/vd-chat-shimmer.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdChatTool` | [vd-chat-tool.md](skills/components/vd-chat-tool.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdChatTyping` | [vd-chat-typing.md](skills/components/vd-chat-typing.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdMarkdown` | [vd-markdown.md](skills/components/vd-markdown.md) | https://vd3.vanduo.dev/components/chat.md |
| `VdCenter` | [vd-center.md](skills/components/vd-center.md) | https://vd3.vanduo.dev/components/primitives.md |
| `VdCheckbox` | [vd-checkbox.md](skills/components/vd-checkbox.md) | https://vd3.vanduo.dev/components/forms.md |
| `VdCheckboxGroup` | [vd-checkbox-group.md](skills/components/vd-checkbox-group.md) | https://vd3.vanduo.dev/components/forms.md |
| `VdChip` | [vd-chip.md](skills/components/vd-chip.md) | https://vd3.vanduo.dev/components/chip.md |
| `VdCodeSnippet` | [vd-code-snippet.md](skills/components/vd-code-snippet.md) | https://vd3.vanduo.dev/components/code-snippet.md |
| `VdCollection` | [vd-collection.md](skills/components/vd-collection.md) | https://vd3.vanduo.dev/components/collection.md |
| `VdColorRosette` | [vd-color-rosette.md](skills/components/vd-color-rosette.md) | https://vd3.vanduo.dev/components/color-rosette.md |
| `VdCover` | [vd-cover.md](skills/components/vd-cover.md) | https://vd3.vanduo.dev/components/primitives.md |
| `VdCustomSelect` | [vd-custom-select.md](skills/components/vd-custom-select.md) | https://vd3.vanduo.dev/components/forms.md |
| `VdDataTable` | [vd-data-table.md](skills/components/vd-data-table.md) | https://vd3.vanduo.dev/components/table.md |
| `VdDatepicker` | [vd-datepicker.md](skills/components/vd-datepicker.md) | https://vd3.vanduo.dev/components/datepicker.md |
| `VdDocSearch` | [vd-doc-search.md](skills/components/vd-doc-search.md) | https://vd3.vanduo.dev/components/doc-search.md |
| `VdDock` | [vd-dock.md](skills/components/vd-dock.md) | https://vd3.vanduo.dev/components/dock.md |
| `VdDockItem` | [vd-dock-item.md](skills/components/vd-dock-item.md) | https://vd3.vanduo.dev/components/dock.md |
| `VdEmptyState` | [vd-empty-state.md](skills/components/vd-empty-state.md) | https://vd3.vanduo.dev/components/table.md |
| `VdExpandTransition` | [vd-expand-transition.md](skills/components/vd-expand-transition.md) | https://vd3.vanduo.dev/core/motion.md |
| `VdFab` | [vd-fab.md](skills/components/vd-fab.md) | https://vd3.vanduo.dev/components/fab.md |
| `VdFlexDeck` | [vd-flex-deck.md](skills/components/vd-flex-deck.md) | https://vd3.vanduo.dev/components/flex-deck.md |
| `VdFlow` | [vd-flow.md](skills/components/vd-flow.md) | https://vd3.vanduo.dev/components/flow.md |
| `VdFooter` | [vd-footer.md](skills/components/vd-footer.md) | https://vd3.vanduo.dev/components/footer.md |
| `VdForgotPassword` | [vd-forgot-password.md](skills/components/vd-forgot-password.md) | https://vd3.vanduo.dev/components/login.md |
| `VdFrame` | [vd-frame.md](skills/components/vd-frame.md) | https://vd3.vanduo.dev/components/primitives.md |
| `VdGlobalSearch` | [vd-global-search.md](skills/components/vd-global-search.md) | https://vd3.vanduo.dev/components/global-search.md |
| `VdGoldenBento` | [vd-golden-bento.md](skills/components/vd-golden-bento.md) | https://vd3.vanduo.dev/core/golden-sections.md |
| `VdGoldenSection` | [vd-golden-section.md](skills/components/vd-golden-section.md) | https://vd3.vanduo.dev/core/golden-sections.md |
| `VdIcon` | [vd-icon.md](skills/components/vd-icon.md) | https://vd3.vanduo.dev/core/icons.md |
| `VdImageBox` | [vd-image-box.md](skills/components/vd-image-box.md) | https://vd3.vanduo.dev/media/image-box.md |
| `VdInline` | [vd-inline.md](skills/components/vd-inline.md) | https://vd3.vanduo.dev/components/primitives.md |
| `VdInput` | [vd-input.md](skills/components/vd-input.md) | https://vd3.vanduo.dev/components/forms.md |
| `VdLogin` | [vd-login.md](skills/components/vd-login.md) | https://vd3.vanduo.dev/components/login.md |
| `VdMenu` | [vd-menu.md](skills/components/vd-menu.md) | https://vd3.vanduo.dev/components/menu.md |
| `VdModal` | [vd-modal.md](skills/components/vd-modal.md) | https://vd3.vanduo.dev/components/modal.md |
| `VdNavbar` | [vd-navbar.md](skills/components/vd-navbar.md) | https://vd3.vanduo.dev/components/navbar.md |
| `VdOffcanvas` | [vd-offcanvas.md](skills/components/vd-offcanvas.md) | https://vd3.vanduo.dev/components/offcanvas.md |
| `VdOtpInput` | [vd-otp-input.md](skills/components/vd-otp-input.md) | https://vd3.vanduo.dev/components/forms.md |
| `VdPagination` | [vd-pagination.md](skills/components/vd-pagination.md) | https://vd3.vanduo.dev/components/pagination.md |
| `VdPreloader` | [vd-preloader.md](skills/components/vd-preloader.md) | https://vd3.vanduo.dev/components/preloader.md |
| `VdProgress` | [vd-progress.md](skills/components/vd-progress.md) | https://vd3.vanduo.dev/components/progress.md |
| `VdRadioGroup` | [vd-radio-group.md](skills/components/vd-radio-group.md) | https://vd3.vanduo.dev/components/forms.md |
| `VdRating` | [vd-rating.md](skills/components/vd-rating.md) | https://vd3.vanduo.dev/components/rating.md |
| `VdSelect` | [vd-select.md](skills/components/vd-select.md) | https://vd3.vanduo.dev/components/forms.md |
| `VdSeparator` | [vd-separator.md](skills/components/vd-separator.md) | https://vd3.vanduo.dev/components/separator.md |
| `VdSidenav` | [vd-sidenav.md](skills/components/vd-sidenav.md) | https://vd3.vanduo.dev/components/sidenav.md |
| `VdSignUp` | [vd-sign-up.md](skills/components/vd-sign-up.md) | https://vd3.vanduo.dev/components/login.md |
| `VdSkeleton` | [vd-skeleton.md](skills/components/vd-skeleton.md) | https://vd3.vanduo.dev/components/skeleton.md |
| `VdSlider` | [vd-slider.md](skills/components/vd-slider.md) | https://vd3.vanduo.dev/components/slider.md |
| `VdSpinner` | [vd-spinner.md](skills/components/vd-spinner.md) | https://vd3.vanduo.dev/components/spinner.md |
| `VdStack` | [vd-stack.md](skills/components/vd-stack.md) | https://vd3.vanduo.dev/components/primitives.md |
| `VdStepper` | [vd-stepper.md](skills/components/vd-stepper.md) | https://vd3.vanduo.dev/components/stepper.md |
| `VdSwitch` | [vd-switch.md](skills/components/vd-switch.md) | https://vd3.vanduo.dev/components/switch.md |
| `VdSwitcher` | [vd-switcher.md](skills/components/vd-switcher.md) | https://vd3.vanduo.dev/components/primitives.md |
| `VdTable` | [vd-table.md](skills/components/vd-table.md) | https://vd3.vanduo.dev/components/table.md |
| `VdTabs` | [vd-tabs.md](skills/components/vd-tabs.md) | https://vd3.vanduo.dev/components/tabs.md |
| `VdThemeCustomizer` | [vd-theme-customizer.md](skills/components/vd-theme-customizer.md) | https://vd3.vanduo.dev/components/theme-customizer.md |
| `VdThemeSwitcher` | [vd-theme-switcher.md](skills/components/vd-theme-switcher.md) | https://vd3.vanduo.dev/components/theme-switcher.md |
| `VdTimepicker` | [vd-timepicker.md](skills/components/vd-timepicker.md) | https://vd3.vanduo.dev/components/timepicker.md |
| `VdToast` | [vd-toast.md](skills/components/vd-toast.md) | https://vd3.vanduo.dev/components/toast.md |
| `VdToastContainer` | [vd-toast-container.md](skills/components/vd-toast-container.md) | https://vd3.vanduo.dev/components/toast.md |
| `VdTooltip` | [vd-tooltip.md](skills/components/vd-tooltip.md) | https://vd3.vanduo.dev/components/tooltip.md |
| `VdTransfer` | [vd-transfer.md](skills/components/vd-transfer.md) | https://vd3.vanduo.dev/components/transfer.md |
| `VdTransition` | [vd-transition.md](skills/components/vd-transition.md) | https://vd3.vanduo.dev/core/motion.md |
| `VdTree` | [vd-tree.md](skills/components/vd-tree.md) | https://vd3.vanduo.dev/components/tree.md |
| `VdTreeNode` | [vd-tree-node.md](skills/components/vd-tree-node.md) | https://vd3.vanduo.dev/components/tree.md |

## Composables Index (47 Modules)

| Module / Primary Export | Skill File | Agent Docs (`.md`) |
| :--- | :--- | :--- |
| `useAffix.ts` | [use-affix.md](skills/composables/use-affix.md) | https://vd3.vanduo.dev/guides/vd3-ecosystem.md |
| `useChat.ts` | [use-chat.md](skills/composables/use-chat.md) | https://vd3.vanduo.dev/components/chat.md |
| `useChatWindow.ts` | [use-chat-window.md](skills/composables/use-chat-window.md) | https://vd3.vanduo.dev/components/chat.md |
| `useClickOutside.ts` | [use-click-outside.md](skills/composables/use-click-outside.md) | https://vd3.vanduo.dev/guides/vd3-ecosystem.md |
| `useDatepicker.ts` | [use-datepicker.md](skills/composables/use-datepicker.md) | https://vd3.vanduo.dev/components/datepicker.md |
| `useDocSearch.ts` | [use-doc-search.md](skills/composables/use-doc-search.md) | https://vd3.vanduo.dev/components/doc-search.md |
| `useDockBrandSpin.ts` | [use-dock-brand-spin.md](skills/composables/use-dock-brand-spin.md) | https://vd3.vanduo.dev/components/dock.md |
| `useDockOrientation.ts` | [use-dock-orientation.md](skills/composables/use-dock-orientation.md) | https://vd3.vanduo.dev/components/dock.md |
| `useDraggable.ts` | [use-draggable.md](skills/composables/use-draggable.md) | https://vd3.vanduo.dev/interactive/draggable.md |
| `useDropdown.ts` | [use-dropdown.md](skills/composables/use-dropdown.md) | https://vd3.vanduo.dev/components/dropdown.md |
| `useFlexDeck.ts` | [use-flex-deck.md](skills/composables/use-flex-deck.md) | https://vd3.vanduo.dev/components/flex-deck.md |
| `useFlow.ts` | [use-flow.md](skills/composables/use-flow.md) | https://vd3.vanduo.dev/components/flow.md |
| `useFocusTrap.ts` | [use-focus-trap.md](skills/composables/use-focus-trap.md) | https://vd3.vanduo.dev/guides/accessibility.md |
| `useGlass.ts` | [use-glass.md](skills/composables/use-glass.md) | https://vd3.vanduo.dev/effects/glass.md |
| `useGlobalSearch.ts` | [use-global-search.md](skills/composables/use-global-search.md) | https://vd3.vanduo.dev/components/global-search.md |
| `useGrid.ts` | [use-grid.md](skills/composables/use-grid.md) | https://vd3.vanduo.dev/core/grid-system.md |
| `useIconPack.ts` | [use-icon-pack.md](skills/composables/use-icon-pack.md) | https://vd3.vanduo.dev/core/icons.md |
| `useImageBox.ts` | [use-image-box.md](skills/composables/use-image-box.md) | https://vd3.vanduo.dev/media/image-box.md |
| `useKeyboardNav.ts` | [use-keyboard-nav.md](skills/composables/use-keyboard-nav.md) | https://vd3.vanduo.dev/guides/accessibility.md |
| `useLazyLoad.ts` | [use-lazy-load.md](skills/composables/use-lazy-load.md) | https://vd3.vanduo.dev/guides/lazy-loading.md |
| `useMorph.ts` | [use-morph.md](skills/composables/use-morph.md) | https://vd3.vanduo.dev/effects/morph.md |
| `useMorphBadges.ts` | [use-morph-badges.md](skills/composables/use-morph-badges.md) | https://vd3.vanduo.dev/effects/morph.md |
| `useMotion.ts` (`useReducedMotion`, `setMotion`) | [use-motion.md](skills/composables/use-motion.md) | https://vd3.vanduo.dev/core/motion.md |
| `useNavbarGlassScroll.ts` | [use-navbar-glass-scroll.md](skills/composables/use-navbar-glass-scroll.md) | https://vd3.vanduo.dev/components/navbar.md |
| `useParallax.ts` | [use-parallax.md](skills/composables/use-parallax.md) | https://vd3.vanduo.dev/effects/parallax.md |
| `usePopover.ts` | [use-popover.md](skills/composables/use-popover.md) | https://vd3.vanduo.dev/components/popover.md |
| `useRipple.ts` | [use-ripple.md](skills/composables/use-ripple.md) | https://vd3.vanduo.dev/components/ripple.md |
| `useScrollspy.ts` | [use-scrollspy.md](skills/composables/use-scrollspy.md) | https://vd3.vanduo.dev/components/scrollspy.md |
| `useSearch.ts` | [use-search.md](skills/composables/use-search.md) | https://vd3.vanduo.dev/interactive/search.md |
| `useSidenav.ts` | [use-sidenav.md](skills/composables/use-sidenav.md) | https://vd3.vanduo.dev/components/sidenav.md |
| `useSlider.ts` | [use-slider.md](skills/composables/use-slider.md) | https://vd3.vanduo.dev/components/slider.md |
| `useSpotlight.ts` | [use-spotlight.md](skills/composables/use-spotlight.md) | https://vd3.vanduo.dev/components/spotlight.md |
| `useStepper.ts` | [use-stepper.md](skills/composables/use-stepper.md) | https://vd3.vanduo.dev/components/stepper.md |
| `useSuggest.ts` | [use-suggest.md](skills/composables/use-suggest.md) | https://vd3.vanduo.dev/components/autocomplete.md |
| `useSurface.ts` | [use-surface.md](skills/composables/use-surface.md) | https://vd3.vanduo.dev/effects/surfaces.md |
| `useTableState.ts` | [use-table-state.md](skills/composables/use-table-state.md) | https://vd3.vanduo.dev/components/table.md |
| `useTabs.ts` | [use-tabs.md](skills/composables/use-tabs.md) | https://vd3.vanduo.dev/components/tabs.md |
| `useTheme.ts` (`useThemePreference`) | [use-theme.md](skills/composables/use-theme.md) | https://vd3.vanduo.dev/guides/theme-customizer.md |
| `useThemeBridge.ts` | [use-theme-bridge.md](skills/composables/use-theme-bridge.md) | https://vd3.vanduo.dev/guides/theme-customizer.md |
| `useThemeFavicon.ts` | [use-theme-favicon.md](skills/composables/use-theme-favicon.md) | https://vd3.vanduo.dev/guides/theme-customizer.md |
| `useTimeline.ts` | [use-timeline.md](skills/composables/use-timeline.md) | https://vd3.vanduo.dev/components/timeline.md |
| `useTimepicker.ts` | [use-timepicker.md](skills/composables/use-timepicker.md) | https://vd3.vanduo.dev/components/timepicker.md |
| `useToast.ts` | [use-toast.md](skills/composables/use-toast.md) | https://vd3.vanduo.dev/components/toast.md |
| `useTooltips.ts` | [use-tooltips.md](skills/composables/use-tooltips.md) | https://vd3.vanduo.dev/components/tooltip.md |
| `useValidate.ts` | [use-validate.md](skills/composables/use-validate.md) | https://vd3.vanduo.dev/components/form-validation.md |
| `useWaterField.ts` | [use-water-field.md](skills/composables/use-water-field.md) | https://vd3.vanduo.dev/effects/water-field.md |
| `useWaypoint.ts` | [use-waypoint.md](skills/composables/use-waypoint.md) | https://vd3.vanduo.dev/guides/vd3-ecosystem.md |
