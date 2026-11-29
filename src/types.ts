/**
 * Shared status-variant vocabulary for Vanduo components.
 *
 * A single palette applied consistently across VdButton, VdAlert, VdBadge,
 * VdChip (and the validation subset on form controls). Replaces the per-component
 * variant sets that existed through 0.2.x — notably unifying the `error`/`danger`
 * spelling onto `danger`.
 */
export type StatusVariant =
  "primary" | "secondary" | "success" | "warning" | "danger" | "info";

/**
 * `VdThemeCustomizer` presentation:
 * - `panel`: classic 320px slide-in/dropdown editor.
 * - `swatches`: hinged primary-only radial fan for compact chrome.
 * - `studio`: smooth host-bar clone unfold into Theme Studio (`full` XL modal
 *   with 360-degree swatch-blade rosettes + rich visual mini-demos, or `compact`
 *   twin-ring card).
 */
export type ThemeCustomizerVariant = "panel" | "swatches" | "studio";

/** Size/density mode for `VdThemeCustomizer` when `variant="studio"`. */
export type StudioCustomizerSize = "full" | "compact";

/** Alignment of `VdThemeCustomizer` (`variant="studio"`) along the host dock/navbar axis. */
export type StudioAlign = "dock-end" | "center" | "trigger";

/** Axis the swatches fan or studio unfolds along. */
export type SwatchFanDirection = "up" | "down" | "left" | "right";

/**
 * `direction` prop value. `auto` unfolds away from the nearest viewport edge and
 * re-resolves whenever the trigger moves.
 */
export type SwatchFanDirectionOption = "auto" | SwatchFanDirection;
