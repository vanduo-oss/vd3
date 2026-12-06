// @vanduo-oss/vd3 — Vanduo UI for Vue 3. Tree-shakeable named exports.
// Standalone: no IIFE runtime, no `loadVanduoRuntime`.

export const VD3_VERSION = "2.0.0";

// ── Plugin ───────────────────────────────────────────────────
export { VanduoVue } from "./plugin";

// ── Components ───────────────────────────────────────────────
export { default as VdAccordion } from "./components/VdAccordion.vue";
export { default as VdAlert } from "./components/VdAlert.vue";
export { default as VdAuthCard } from "./components/VdAuthCard.vue";
export { default as VdAvatar } from "./components/VdAvatar.vue";
export { default as VdBadge } from "./components/VdBadge.vue";
export { default as VdBreadcrumb } from "./components/VdBreadcrumb.vue";
export { default as VdButton } from "./components/VdButton.vue";
export { default as VdButtonGroup } from "./components/VdButtonGroup.vue";
export { default as VdCard } from "./components/VdCard.vue";
export { default as VdCheckbox } from "./components/VdCheckbox.vue";
export { default as VdCheckboxGroup } from "./components/VdCheckboxGroup.vue";
export { default as VdChip } from "./components/VdChip.vue";
export { default as VdCodeSnippet } from "./components/VdCodeSnippet.vue";
export { default as VdColorRosette } from "./components/VdColorRosette.vue";
export type { ColorRosetteOption } from "./components/VdColorRosette.vue";
export { default as VdCollection } from "./components/VdCollection.vue";
export { default as VdCustomSelect } from "./components/VdCustomSelect.vue";
export { default as VdDataTable } from "./components/VdDataTable.vue";
export { default as VdDatepicker } from "./components/VdDatepicker.vue";
export type { DateRangeValue } from "./components/VdDatepicker.vue";
export { default as VdDocSearch } from "./components/VdDocSearch.vue";
export { default as VdGlobalSearch } from "./components/VdGlobalSearch.vue";
export { default as VdDock } from "./components/VdDock.vue";
export { default as VdDockItem } from "./components/VdDockItem.vue";
export { default as VdEmptyState } from "./components/VdEmptyState.vue";
export { default as VdExpandTransition } from "./components/VdExpandTransition.vue";
export { default as VdFab } from "./components/VdFab.vue";
export { default as VdFlexDeck } from "./components/VdFlexDeck.vue";
export type { FlexDeckItem } from "./components/VdFlexDeck.vue";
export { default as VdFlow } from "./components/VdFlow.vue";
export { default as VdFooter } from "./components/VdFooter.vue";
export { default as VdForgotPassword } from "./components/VdForgotPassword.vue";
export { default as VdGoldenBento } from "./components/VdGoldenBento.vue";
export type { GoldenBentoDirection } from "./components/VdGoldenBento.vue";
export { default as VdGoldenSection } from "./components/VdGoldenSection.vue";
export type {
  GoldenSectionAspect,
  GoldenSectionOrientation,
  GoldenSectionVariant,
  GoldenSurfaceName,
} from "./components/VdGoldenSection.vue";
export { default as VdIcon } from "./components/VdIcon.vue";
export { default as VdImageBox } from "./components/VdImageBox.vue";
export type { VdImageItem } from "./components/VdImageBox.vue";
export { default as VdInput } from "./components/VdInput.vue";
export { default as VdLogin } from "./components/VdLogin.vue";
export { default as VdMenu } from "./components/VdMenu.vue";
export { default as VdModal } from "./components/VdModal.vue";
export { default as VdNavbar } from "./components/VdNavbar.vue";
export { default as VdOffcanvas } from "./components/VdOffcanvas.vue";
export { default as VdOtpInput } from "./components/VdOtpInput.vue";
export { default as VdPagination } from "./components/VdPagination.vue";
export { default as VdPreloader } from "./components/VdPreloader.vue";
export { default as VdProgress } from "./components/VdProgress.vue";
export { default as VdRadioGroup } from "./components/VdRadioGroup.vue";
export { default as VdRating } from "./components/VdRating.vue";
export { default as VdSelect } from "./components/VdSelect.vue";
export { default as VdSeparator } from "./components/VdSeparator.vue";
export { default as VdSidenav } from "./components/VdSidenav.vue";
export { default as VdSignUp } from "./components/VdSignUp.vue";
export { default as VdSkeleton } from "./components/VdSkeleton.vue";
export { default as VdSlider } from "./components/VdSlider.vue";
export { default as VdSpinner } from "./components/VdSpinner.vue";
export { default as VdStepper } from "./components/VdStepper.vue";
export type { StepperStep } from "./components/VdStepper.vue";
export { default as VdSwitch } from "./components/VdSwitch.vue";
export { default as VdTable } from "./components/VdTable.vue";
export { default as VdTabs } from "./components/VdTabs.vue";
export { default as VdThemeCustomizer } from "./components/VdThemeCustomizer.vue";
export { default as VdThemeSwitcher } from "./components/VdThemeSwitcher.vue";
export { default as VdTimepicker } from "./components/VdTimepicker.vue";
export { default as VdToast } from "./components/VdToast.vue";
export { default as VdToastContainer } from "./components/VdToastContainer.vue";
export { default as VdTooltip } from "./components/VdTooltip.vue";
export { default as VdTransfer } from "./components/VdTransfer.vue";
export { default as VdTransition } from "./components/VdTransition.vue";
export type { TransitionPreset } from "./components/VdTransition.vue";
export { default as VdTree } from "./components/VdTree.vue";
export { default as VdTreeNode } from "./components/VdTreeNode.vue";

// ── AI Chat ──────────────────────────────────────────────────
export { default as VdChat } from "./components/VdChat.vue";
export { default as VdChatAttachment } from "./components/VdChatAttachment.vue";
export { default as VdChatMessage } from "./components/VdChatMessage.vue";
export type {
  ChatMessageAction,
  ChatMessageAvatar,
  ChatMessageSide,
  ChatMessageVariant,
} from "./components/VdChatMessage.vue";
export { default as VdChatMessages } from "./components/VdChatMessages.vue";
export type { ChatRoleMessageProps } from "./components/VdChatMessages.vue";
export { default as VdChatPalette } from "./components/VdChatPalette.vue";
export type { ChatPaletteVariant } from "./components/VdChatPalette.vue";
export { default as VdChatPrompt } from "./components/VdChatPrompt.vue";
export { default as VdChatPromptSubmit } from "./components/VdChatPromptSubmit.vue";
export { default as VdChatReasoning } from "./components/VdChatReasoning.vue";
export { default as VdChatShimmer } from "./components/VdChatShimmer.vue";
export { default as VdChatTool } from "./components/VdChatTool.vue";
export { default as VdChatTyping } from "./components/VdChatTyping.vue";
export { default as VdMarkdown } from "./components/VdMarkdown.vue";
export { renderMarkdown } from "./chat/markdown";
export type { RenderMarkdownOptions } from "./chat/markdown";
export {
  CHAT_WINDOW_KEY_STEP,
  CHAT_WINDOW_KEY_STEP_LARGE,
  CHAT_WINDOW_MAX_SIZE,
  CHAT_WINDOW_MIN_SIZE,
  CHAT_WINDOW_RESIZE_DIRS,
  CHAT_WINDOW_VIEWPORT_MARGIN,
  DEFAULT_CHAT_WINDOW_POS,
  DEFAULT_CHAT_WINDOW_SIZE,
  clampChatWindowPoint,
  clampChatWindowSize,
  resizeChatWindowBox,
} from "./chat/window";
export type {
  ChatWindowBox,
  ChatWindowPoint,
  ChatWindowResizeDir,
  ChatWindowResizeResult,
  ChatWindowSize,
} from "./chat/window";
export {
  chatId,
  chatText,
  createTextMessage,
} from "./chat/types";
export type {
  ChatFilePart,
  ChatMessage,
  ChatPart,
  ChatReasoningPart,
  ChatRole,
  ChatSourcePart,
  ChatStatus,
  ChatTextPart,
  ChatToolPart,
  ChatToolState,
  ChatTransport,
  ChatTransportContext,
} from "./chat/types";

// ── Layout primitives ────────────────────────────────────────
export { default as VdBox } from "./components/primitives/VdBox.vue";
export { default as VdCenter } from "./components/primitives/VdCenter.vue";
export { default as VdCover } from "./components/primitives/VdCover.vue";
export { default as VdFrame } from "./components/primitives/VdFrame.vue";
export { default as VdInline } from "./components/primitives/VdInline.vue";
export { default as VdStack } from "./components/primitives/VdStack.vue";
export { default as VdSwitcher } from "./components/primitives/VdSwitcher.vue";

// ── Composables ──────────────────────────────────────────────
export * from "./composables/useAffix";
export * from "./composables/useChat";
export * from "./composables/useChatWindow";
export * from "./composables/useClickOutside";
export * from "./composables/useDatepicker";
export * from "./composables/useDocSearch";
export * from "./composables/useGlobalSearch";
export * from "./composables/useDockOrientation";
export * from "./composables/useDockBrandSpin";
export * from "./composables/useDraggable";
export * from "./composables/useDropdown";
export * from "./composables/useFlexDeck";
export * from "./composables/useFlow";
export * from "./composables/useFocusTrap";
export * from "./composables/useGlass";
export * from "./composables/useGrid";
export * from "./composables/useIconPack";
export * from "./composables/useImageBox";
export * from "./composables/useKeyboardNav";
export * from "./composables/useLazyLoad";
export * from "./composables/useWaterField";
export * from "./composables/useMorph";
export * from "./composables/useMorphBadges";
export * from "./composables/useMotion";
export * from "./composables/useNavbarGlassScroll";
export * from "./composables/useParallax";
export * from "./composables/usePopover";
export * from "./composables/useRipple";
export * from "./composables/useScrollspy";
export * from "./composables/useSearch";
export * from "./composables/useSidenav";
export * from "./composables/useSlider";
export * from "./composables/useSpotlight";
export * from "./composables/useStepper";
export * from "./composables/useSuggest";
export * from "./composables/useSurface";
export * from "./composables/useTableState";
export * from "./composables/useTabs";
export * from "./composables/useTheme";
export * from "./composables/useThemeBridge";
export * from "./composables/useThemeFavicon";
export * from "./composables/useTimeline";
export * from "./composables/useTimepicker";
export * from "./composables/useToast";
export * from "./composables/useTooltips";
export * from "./composables/useValidate";
export * from "./composables/useWaypoint";

// ── Effects (factories) ──────────────────────────────────────
export {
  BUILTIN_ICON_PACK,
  getDefaultIconPack,
  getIconPackOptions,
  resetIconPack,
  resolveIcon,
  setDefaultIconPack,
  setIconPack,
  setIconPackOptions,
} from "./composables/useIconPack";
// ── Effects (factories) ──────────────────────────────────────
export { createWaterField } from "./effects/createWaterField";
export type {
  WaterFieldEngine,
  WaterFieldOptions,
  Rgb,
} from "./effects/createWaterField";

// ── Utilities ────────────────────────────────────────────────
export * from "./utils/sanitizeHtml";
// ── Shared types ──────────────────────────────────────────────
export type {
  StatusVariant,
  StudioAlign,
  StudioCustomizerSize,
  StudioGlass,
  StudioMotion,
  StudioMotionSpeed,
  SwatchFanDirection,
  SwatchFanDirectionOption,
  ThemeCustomizerVariant,
} from "./types";

// ── Re-exported component types ───────────────────────────────
export type { BreadcrumbItem } from "./components/VdBreadcrumb.vue";
export type { TreeNode } from "./components/VdTreeNode.vue";
export type {
  AuthProvider,
  ForgotPasswordSubmit,
  LoginSubmit,
  SignUpSubmit,
} from "./components/auth-types";
export type {
  VdRadioOption,
  VdRadioGroupProps,
  VdSelectOption,
  VdSelectProps,
} from "./components/form-types";
export type {
  DataTableAlign,
  DataTableColumn,
  DataTableSelectable,
  DataTableVariant,
} from "./components/VdDataTable.vue";
