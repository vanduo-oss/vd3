> ⚠️ **Maintenance ending 2027-01-31.** vanduo-oss cannot continue maintaining this project due to lack of time resources. Critical/security fixes only until the final release (2027-01-15 freeze); the repository will be archived on **2027-01-31**. There is no replacement or migration path. See the [pinned announcement issue](https://github.com/vanduo-oss/vd3/issues/44) for details and takeover options.

<p align="center">
  <img src="https://raw.githubusercontent.com/vanduo-oss/vd3/main/assets/vd3-ui-lockup-dark.svg" alt="VD3 UI" width="360">
</p>

# @vanduo-oss/vd3

<a href="https://snyk.io/?utm_source=open-source&utm_medium=pg-ptr&utm_campaign=ref-2501-osp&utm_content=pg-cta"><img src="https://raw.githubusercontent.com/vanduo-oss/vd3/main/assets/scanned-by-snyk.png" alt="Scanned by Snyk" width="206" height="141"></a>

[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Vanduo UI for Vue 3: design tokens, CSS, and typed `Vd*` components. Sole peer: `vue >=3.3`. No Pinia.

**Status: 2.0.0.** Long guides live at [vd3.vanduo.dev](https://vd3.vanduo.dev/). Agents use [SKILL.md](./SKILL.md). Release notes are in [CHANGELOG.md](./CHANGELOG.md).

## Install

```sh
pnpm add @vanduo-oss/vd3
```

## Usage

Import the stylesheet, register the plugin, and render named components. The plugin does not register components globally.

```ts
import { createApp } from "vue";
import { VanduoVue } from "@vanduo-oss/vd3";
import "@vanduo-oss/vd3/css";
import App from "./App.vue";

createApp(App).use(VanduoVue).mount("#app");
```

`app.use(VanduoVue, { themeDefaults, storagePrefix })` overrides the baseline before the theme model reads it, and remaps the seven `localStorage` keys (default prefix `vanduo-`).

```vue
<script setup lang="ts">
import { VdButton, VdCard } from "@vanduo-oss/vd3";
</script>

<template>
  <VdCard>
    <VdButton variant="primary">Save</VdButton>
  </VdCard>
</template>
```

## Components and composables

Named exports only.

- **85 components** — 78 `Vd*` components (including the `VdChat*` / `VdMarkdown` AI Chat family) plus 7 layout primitives (`VdBox`, `VdCenter`, `VdCover`, `VdFrame`, `VdInline`, `VdStack`, `VdSwitcher`).
- **47 composable modules** — the theme & icon-pack API (`setThemeDefaults`, `setPaletteOptions`, `setIconPackOptions`, `useIconPack`, `useThemeBridge`, and `useThemePreference`), motion system (`useMotion`), surface focal drift (`useSurface`), AI chat (`useChat`, `useChatWindow`), plus form (`useSlider`, `useStepper`, `useDatepicker`, `useTimepicker`), overlay, and layout helpers. `sanitizeHtml` is exported too.

Per-component props are in [SKILL.md](./SKILL.md) and the [docs](https://vd3.vanduo.dev/).

## Theming and Motion

`applyPreference` and `useThemePreference` set seven attributes on `<html>`: `data-palette`, `data-primary`, `data-neutral`, `data-radius`, `data-theme`, `data-font`, and `data-motion`. CSS resolves those into `--vd-*` custom properties. Preferences persist as `vanduo-palette`, `vanduo-primary-color`, `vanduo-neutral-color`, `vanduo-radius`, `vanduo-theme-preference`, `vanduo-font-preference`, and `vanduo-motion`. `storagePrefix` (or `setStoragePrefix`) changes that prefix. There is no migration between prefixes. Apps that share one module instance share theme state.

Text fonts are not bundled. `data-font` selects a stack; the host supplies `@font-face`, or stays on `system`. Pass `fontOptions` before the theme model reads storage, and include the default font key. `family` and `mono` write `--vd-font-family-sans` / `--vd-font-family-base` and `--vd-font-family-mono`. Omit them to keep the `[data-font]` rules.

Token data (`DEFAULTS`, `PALETTE_OPTIONS`, `tokens`) is re-exported from the package root. Raw JSON is `@vanduo-oss/vd3/tokens.json` (a flat CSS-variable map, not a DTCG interchange file). Vanduo ships its Fibonacci palette and zero-dependency SVG chrome icons out of the box; consumers can register additional palettes via `paletteOptions` and icon packs via `iconPackOptions`.

Filled primary surfaces use `--vd-text-on-primary` and `--vd-text-on-primary-hover`. Status fills use `--vd-text-on-status`. `--vd-text-inverse` is the dark-surface token, not on-fill ink.

## SSR

Browser access is client-guarded (`typeof window`, `onMounted`, `onScopeDispose`). Nothing touches `window`, `document`, `localStorage`, or `matchMedia` during server render. `useThemePreference` seeds from defaults on the server and hydrates from storage on the first client call. Theme preferences and toast queues are module-wide: static SSR shells work, and request-specific mutations are not isolated. A storage prefix is not per-request state.

## Security

This repo is monitored with [Snyk](https://snyk.io/?utm_source=open-source&utm_medium=pg-ptr&utm_campaign=ref-2501-osp&utm_content=pg-cta).

- Zero runtime dependencies beyond the `vue >=3.3` peer. No Pinia.
- Hardened `.npmrc`: `ignore-scripts`, `minimum-release-age`, `save-exact`, `strict-peer-dependencies`, `trust-policy=no-downgrade`, `block-exotic-subdeps`, and an explicit `registry`.
- [MIT](./LICENSE) — 100% first-party code and assets (zero third-party licenses).

## Exports

| Export | Contents |
| --- | --- |
| `@vanduo-oss/vd3` | Components, composables, theme API, token data |
| `@vanduo-oss/vd3/highlight` | Optional `highlightCode` / `highlight` helpers |
| `@vanduo-oss/vd3/css` | Full stylesheet (`dist/vd3.min.css`) |
| `@vanduo-oss/vd3/tokens.json` | Resolved flat CSS-variable data (`dist/tokens.json`) |

## Development

Node 26 LTS (`nvm use` from `.nvmrc`) and pnpm 10.28.2. `engines.node` `>=20.19.0` is the consumer floor, not the development runtime. Bootstrap with `pnpm install && pnpm build:tokens`, then the gates in [CONTRIBUTING.md](./CONTRIBUTING.md).

## Documentation

- [vd3.vanduo.dev](https://vd3.vanduo.dev/)
- [SKILL.md](./SKILL.md) — agent reference
- [CHANGELOG.md](./CHANGELOG.md)
- [CONTRIBUTING.md](./CONTRIBUTING.md)

## License

[MIT](./LICENSE) © Vanduo
