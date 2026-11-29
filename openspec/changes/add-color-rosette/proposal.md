# `VdColorRosette` — Fibonacci-Shape Color Picker

## Why

Full Studio's 360-degree flared-blade wheel is a Fibonacci-proportion color picker (`viewBox="0 0 136 42"`, waist-to-bulb about `φ²`) that only exists as private markup inside `VdThemeCustomizer`. Apps that want that picker without the rest of Theme Studio cannot use it, and the docs can only show the shape by opening Studio.

## What Changes

- Add `VdColorRosette`, a controlled radiogroup that does not read or write the theme.
- Shapes: `blade` (default, flared paddle with a solid color bubble) and `dot` (compact ring).
- `VdThemeCustomizer` `variant="studio"` renders its primary and neutral wheels through `VdColorRosette` in both Full and Compact modes.
- Move the blade and dot-ring visuals into `css/components/color-rosette.css`.

## Capabilities

### New Capabilities

- `components`: `VdColorRosette` radiogroup, blade and dot shapes, keyboard, hover, reduced motion.

### Modified Capabilities

- _None._ Studio keeps the same user-facing wheels; it composes the new component.

## Impact

- New public export `VdColorRosette` and type `ColorRosetteOption`. Component inventory becomes 67.
- Studio tests query the rosette instead of the private blade classes.
- Docs gain a Color Rosette page and a Fibonacci-shape section on the Theme Customizer page.
