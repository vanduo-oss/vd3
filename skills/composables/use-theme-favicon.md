---
name: use-theme-favicon
export: useThemeFavicon
docs: https://vd3.vanduo.dev/guides/theme-customizer.md
---

<!-- api:begin (generated — do not edit) -->
# useThemeFavicon

Module: `src/composables/useThemeFavicon.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `sanitizeFaviconColor` | `(value: unknown) => string` | Validate that a computed CSS color string is a concrete hex/rgb/srgb literal and cannot break out of an SVG attribute. Returns `""` on invalid input. |
| `buildDefaultThemeFaviconSvg` | `(palette: ThemeFaviconPalette) => string` | Default 3-lobe Vanduo geometric mark SVG when no custom `renderSvg` is passed. |
| `toSvgDataUrl` | `(svg: string) => string` | — |
| `installThemeFavicon` | `(options?: ThemeFaviconOptions \| undefined) => () => void` | Imperatively install live `<link rel="icon">` synchronization against `<html>` theme attributes (`data-primary`, `data-palette`, `data-theme`). Returns a cleanup function that disconnects listeners. |
| `useThemeFavicon` | `(options?: ThemeFaviconOptions \| undefined) => { refresh: () => void; stop: () => void; }` | Vue composable wrapper for `installThemeFavicon`. Automatically attaches on mount and cleans up on unmount when called inside component `setup()`. |
| `DEFAULT_FAVICON_PALETTE` | `Readonly<ThemeFaviconPalette>` | — |

## Types

- `ThemeFaviconPalette`: `ThemeFaviconPalette`
- `ThemeFaviconOptions`: `ThemeFaviconOptions`
<!-- api:end -->

## Usage & gotchas

- **Live CSS token probing**: Reads `--vd-brand-lobe-*` / `--vd-primary-*` / `--vd-color-primary` via a temporary hidden `<span>` and updates `<link rel="icon">` (default selector `link[rel="icon"]`, creating one in `<head>` if missing) as an `image/svg+xml` data URL whenever `<html>` `data-primary`, `data-palette`, `data-theme`, or `prefers-color-scheme: dark` changes.
- **Custom SVG & color sanitization**: Pass `renderSvg(palette)` to customize the SVG output, or use `sanitizeFaviconColor` / `buildDefaultThemeFaviconSvg` directly. Resolved colors are validated to hex, `rgb()`, or `color(srgb ...)` literals with `DEFAULT_FAVICON_PALETTE` fallbacks.
- **Lifecycle & `restoreOnUnmount`**: Inside component `setup()`, `useThemeFavicon` attaches on `onMounted` and cleans up on `onBeforeUnmount`; outside `setup()`, it starts immediately when `document` (or `options.document`) exists, so call `stop()` manually. `restoreOnUnmount` defaults to `false`—set `true` to restore the initial `href` on stop/unmount.
- **SSR-safe**: `installThemeFavicon` returns a no-op cleanup when `document` or `window` is unavailable.

## Minimal example

```vue
<script setup lang="ts">
import { useThemeFavicon } from "@vanduo-oss/vd3";

const { refresh, stop } = useThemeFavicon({ restoreOnUnmount: true });
</script>

<template>
  <button type="button" @click="refresh">Refresh favicon</button>
  <button type="button" @click="stop">Stop syncing</button>
</template>
```
