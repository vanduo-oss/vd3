---
name: use-theme-bridge
export: useThemeBridge
docs: https://vd3.vanduo.dev/guides/theme-customizer.md
---

<!-- api:begin (generated — do not edit) -->
# useThemeBridge

Module: `src/composables/useThemeBridge.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `resolvedSchemeIsDark` | `(mode: ThemeMode) => boolean` | Whether `mode` should paint a dark document, including system preference. |
| `applyDarkClass` | `(mode: ThemeMode) => void` | Toggle the Tailwind / Nuxt UI `dark` class from a Vanduo theme mode. |
| `useThemeBridge` | `(mode: Ref<ThemeMode, ThemeMode>, options?: UseThemeBridgeOptions \| undefined) => void` | — |

## Types

- `UseThemeBridgeOptions`: `UseThemeBridgeOptions` — Bridge an app-owned light/dark/system ref onto Vanduo's `data-theme` state. Vanduo keys dark mode off `[data-theme]` on `<html>`. When another system owns the toggle (e.g. `@nuxtjs/color-mode`), pass its mode ref here and Vanduo components follow it — the shared `useThemePreference()` singleton is updated so `VdThemeCustomizer` and other consumers stay in sync. const colorMode = useColorMode(); // app's own state useThemeBridge(computed(() => colorMode.preference as ThemeMode), { syncDarkClass: true, // keep Tailwind / Nuxt UI `.dark` aligned });
<!-- api:end -->

## Usage & gotchas

- **One-way app-to-Vanduo sync**: Pass a reactive `Ref<ThemeMode>` (`"light" | "dark" | "system"`) owned by your app or framework (e.g., `@nuxtjs/color-mode`). On mount and whenever `mode.value` changes, `useThemeBridge` calls `useThemePreference().setTheme(value)` so `<html data-theme>` and `VdThemeCustomizer` stay aligned.
- **Mirroring Tailwind / Nuxt UI `.dark`**: Pass `{ syncDarkClass: true }` to keep `document.documentElement.classList` `.dark` synchronized with both `mode.value` and `useThemePreference().state.theme` (including `prefers-color-scheme: dark` updates when set to `"system"`).
- **SSR & teardown**: `resolvedSchemeIsDark` and `applyDarkClass` guard `window`/`document` for SSR (`resolvedSchemeIsDark("system")` returns `false` on the server). On `onUnmounted`, the media listener is detached and `.dark` is restored to its pre-mount state.

## Minimal example

```ts
import { computed, ref } from "vue";
import { useThemeBridge, type ThemeMode } from "@vanduo-oss/vd3";

const appColorMode = ref<ThemeMode>("system");

useThemeBridge(
  computed(() => appColorMode.value),
  { syncDarkClass: true },
);
```
