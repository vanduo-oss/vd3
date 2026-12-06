# Theme Customizer `studio` Variant, `Unified | Split` Scope & Brand Sync — Design

## Single-Surface Continuous Glide Choreography (rAF)

Two stacked glass elements (a ghost clone cross-fading into the real surface) double the `backdrop-filter` and produce "appearing rectangle" snaps. Instead, `variant="studio"` glides **one** element — `.vd-tc-studio-surface` itself — along a single uninterrupted `requestAnimationFrame` curve (`610ms` open with quartic ease-out, `377ms` close with `easeInOutCubic`):

1. **Measure**: On `open()` / `close()` (surface at rest), read the host bar `trigger.closest(".vd-dock, .vd-navbar")` (fallback: the trigger rect), its computed glass (`background-color`, `border-color`), and the resting surface box (`targetRect`, radius, content width). The studio root sits one z-layer below the host (`--tc-studio-z`) so it glides cleanly from behind the dock edge.
2. **Single uninterrupted glide (`u` 0 → 1)**: Starting from `startRect` tucked right at the dock edge (`8px` thick, `4px` radius, dock-themed via `--tc-dock-bg` / `--tc-dock-border`, aligned to the Studio's exact span), `left`, `top`, `width`, `height`, and `border-radius` interpolate directly into `targetRect` with no intermediate line-pause stop. Opacity ramps over `smoothstep(0, 0.16, u)`, glass cross-fades over `smoothstep(0.08, 0.82, u)`, and `.tc-studio-inner` fades in over `smoothstep(0.28, 0.92, u)`.
3. **Fold**: `close()` smoothly interpolates from the current `u` back to `0` so rapid mid-flight toggles reverse with zero jump. `useReducedMotion()` / `data-motion="reduce|off"` skip the morph and toggle instantly.

`studioAlign` (`"dock-end" | "center" | "trigger"`, default `"dock-end"`) controls alignment along the host dock/navbar axis: `"dock-end"` aligns both `Full` and `Compact` flush with the host dock's ending line on the trigger's half; `"center"` centers along the host bar; `"trigger"` aligns flush with the trigger button itself.

## `Full` vs `Compact` Studio Modes & Turnkey Header Controls

- **Header Controls**: Houses `Light | Dark | System` scheme switching (`showScheme`, default `true`), `Full | Compact` layout switching, one-click `Copy` (`copyable`, default `true`, writing a `setThemeDefaults({ ... })` snippet to the clipboard and emitting `copy`), `Reset`, and `Close`.
- **`Full` Mode (default, `min(94vw, 74rem)` XL modal)**:
  - **Twin 360-Degree Golden-Ratio Flared-Bulb Rosettes**: Primary (24 blades, `15deg` step) and Neutral (12 blades, `30deg` step) render inline SVG C1-tangent flared paddle silhouettes (`.tc-studio-blade-shape` / `.tc-studio-blade-path`, `viewBox="0 0 136 42"`): slender rounded inner stem, gentle concave waist, and circular outer bulb (`R = 19.5`) housing a concentric ~2× larger homogenous color circle (`.tc-studio-blade-dot`). Both Primary and Neutral display unified homogenous solid color circles (including Center Hub orbs and Compact dots). Left-hemisphere blades keep their circular bulb and color dot on the outer rim while counter-rotating `.tc-studio-blade-label` `180deg` so every name reads upright left-to-right.
  - **Expanded Specimen Demos**: Typography cards include a live sample phrase + numerals (`"Sphinx · 0128"`); Border Radius cards render a nested frame + pill specimen morphing to each preset; Motion pairs the 4-stop slider with a live animated micro-stage (springing shuttle pill + harmonic wave bars).
- **`Compact` Mode (`28rem` card)**:
  - Aligns via `studioAlign` and renders the compact twin 24-dot / 12-dot homogenous circular rings (with magnified `scale(1.46)`–`scale(1.48)` hover zoom and swatch halo glow) and concise controls.
  - **Neutral hover preview**: both Full and Compact neutral rosettes preview the scale on pointer enter and restore the committed neutral on leave, matching primary. A click commits. Controlled `neutral` emits `update:neutral` for that preview and `select:neutral` on commit.

## `Unified | Split` Primary Color Scope

- **`unified` (package default)**: `setPrimary(hue)` applies one hue across both Light and Dark themes.
- **`split` (`vd3-docs` default)**: `setPrimary(hue)` writes only the active resolved scheme's slot (`primaryLight` or `primaryDark`, persisted to `{prefix}primary-color-light` / `{prefix}primary-color-dark`), and scheme switches resolve `state.primary` from the matching slot.
- **UI**: Exposed as a `Unified | Split` segmented switch inside both `studio`'s **Color System** header (beside `Open Color | Fibonacci`) and `panel`'s **Primary Color** header. When `Split` is active, a live Sun/Moon dual-swatch badge displays both `Light` and `Dark` hues.

## Brand-Mark Tokens & `useThemeFavicon`

- `css/core/tokens.css` defines `--vd-brand-lobe-light`, `--vd-brand-lobe-mid`, `--vd-brand-lobe-dark`, `--vd-brand-ring`, and `--vd-brand-stroke` from `--vd-primary-*` so SVG brand marks in docks, navbars, and heroes re-tint via pure CSS.
- `src/composables/useThemeFavicon.ts` watches `<html>` theme attributes, sanitizes resolved CSS colors against injection, and updates `<link rel="icon">` with a data-URI SVG (default 3-lobe mark or custom `renderSvg` builder).
