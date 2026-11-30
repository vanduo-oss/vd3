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
 * - `studio`: frosted glass Theme Customizer modal (`full` XL layout with
 *   360-degree swatch-blade rosettes + visual mini-demos, or `compact`
 *   twin-ring card).
 */
export type ThemeCustomizerVariant = "panel" | "swatches" | "studio";

/** Size/density mode for `VdThemeCustomizer` when `variant="studio"`. */
export type StudioCustomizerSize = "full" | "compact";

/** Alignment of `VdThemeCustomizer` (`variant="studio"`) along the host dock/navbar axis. */
export type StudioAlign = "dock-end" | "center" | "trigger";

/** Open/close motion sequence for `VdThemeCustomizer` (`variant="studio"`). */
export type StudioMotion = "spring" | "scale" | "hinge" | "wipe" | "rise";

/** Fibonacci duration multiplier for `variant="studio"` open/close motion (`1` = normal, `2 | 3 | 5` = slower). */
export type StudioMotionSpeed = 1 | 2 | 3 | 5;

/** Surface glass treatment for `VdThemeCustomizer` (`variant="studio"`). */
export type StudioGlass =
  "oola-frost" | "oola-sheer" | "oola-smoke" | "tinted-frost" | "solid";

/** Axis the swatches fan or studio unfolds along. */
export type SwatchFanDirection = "up" | "down" | "left" | "right";

/**
 * `direction` prop value. `auto` unfolds away from the nearest viewport edge and
 * re-resolves whenever the trigger moves.
 */
export type SwatchFanDirectionOption = "auto" | SwatchFanDirection;
