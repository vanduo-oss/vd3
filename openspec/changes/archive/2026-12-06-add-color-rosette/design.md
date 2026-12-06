# `VdColorRosette` — Design

## Controlled radiogroup

The rosette does not call `useThemePreference()`. Callers pass `options` (`value`, `label`, `color`) and `modelValue`. Choosing an option emits `update:modelValue`. Pointer enter emits `hover`; leaving the wheel emits `leave`, so Studio can keep preview-on-hover and cancel it.

`color` is written to `--vd-swatch-color` on each item. Palette-specific hex values are the caller's job. Inside Studio, existing `[data-palette="fibonacci"]` rules also paint `.vd-color-rosette [data-value] .vd-color-rosette-swatch`, so the live Open Color / Fibonacci switch still recolors the wheels.

## Shapes

- `blade` (default): each option is the golden-ratio paddle (`STUDIO_BLADE_PATH`, `viewBox="0 0 136 42"`). The color bubble is a solid circle concentric in the outer bulb. Labels on the left hemisphere (`cos(angle) < -0.02`) rotate 180 degrees so they stay upright. The bulb and bubble stay on the outer rim.
- `dot`: the same radiogroup as a ring of solid circles, used by Compact Studio.

Both shapes share one hub: the active (or hovered) color, its label, and an optional `legend` (`Primary · 24`).

## Keyboard

Arrow keys, Home, and End move the checked radio and move focus with it, matching the previous Studio roving tabindex. The checked option is tabbable; the others are `tabindex="-1"`.

## Motion

Hover scales the blade (`1.14`) and its bubble (`1.22`), and the dot (`1.46`, `1.48` when already active). `prefers-reduced-motion: reduce` (unless `data-motion="full"`), `data-motion="reduce"`, and `data-motion="off"` drop those scales and transitions.

## Studio

Full mode mounts two blade rosettes. Compact mode mounts two dot rosettes. Layout grids (`.tc-studio-rosettes`, `.tc-studio-wheels-compact`) stay in `theme-customizer.css`. Size tokens on `.vd-theme-customizer-studio` (`--tc-studio-rosette-size`, `--tc-studio-wheel-size`, and the blade metrics) inherit into the rosette, which falls back to the same numbers when used alone.
