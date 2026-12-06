---
name: vd-navbar
export: VdNavbar
docs: https://vd3.vanduo.dev/components/navbar.md
---

<!-- api:begin (generated — do not edit) -->
# VdNavbar

`import { VdNavbar } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `variant` | `"solid" \| "transparent" \| "glass" \| undefined` | No | Surface treatment. `glass`/`transparent` get scroll-activated framing. |
| `dark` | `boolean \| undefined` | No | Apply the dark navbar theme (orthogonal to `variant`). |
| `position` | `"fixed" \| "static" \| "fixed-bottom" \| "sticky" \| undefined` | No | Positioning modifier. |
| `float` | `boolean \| undefined` | No | Inset floating capsule (`.vd-navbar-float`) — Fibonacci margin from viewport edges + large radius. Requires `position` `fixed` / `sticky` (or CSS `.vd-navbar-fixed` / `.vd-navbar-sticky`); with the default `static` position only optical padding applies. Pair with `variant="glass"` for frosted chrome. |
| `scrollThreshold` | `number \| undefined` | No | Scroll distance (px) before `vd-navbar-scrolled` engages for glass/transparent. |
| `toggleLabel` | `string \| undefined` | No | Accessible label for the mobile hamburger toggle. |
| `closeOnNavigate` | `boolean \| undefined` | No | Close the mobile menu when a non-dropdown nav link is clicked. |

## Emits

| Event | Payload |
| --- | --- |
| `close` | `—` |
| `toggle` | `open: boolean` |
| `open` | `—` |

## Slots

| Slot | Signature |
| --- | --- |
| `brand` | `((props: {}) => any) \| undefined` |
| `default` | `((props: {}) => any) \| undefined` |
| `actions` | `((props: {}) => any) \| undefined` |

## Exposed

| Member | Signature | Description |
| --- | --- | --- |
| `isOpen` | `Ref<boolean, boolean>` | — |
| `open` | `() => void` | — |
| `close` | `(returnFocus?: boolean \| undefined) => void` | — |
| `toggle` | `() => void` | — |
<!-- api:end -->

## Usage & gotchas

- Slot-driven navigation bar (`#brand`, default slot for `<ul class="vd-navbar-nav">...</ul>`, `#actions`); below `--vd-breakpoint-lg` (992px fallback), the menu collapses behind a hamburger toggle, teleports `.vd-navbar-overlay` to `<body>`, and adds `body.body-navbar-open` while open.
- `float` adds `.vd-navbar-float` (inset floating capsule) and requires `position="fixed"` or `position="sticky"` for full floating layout — under the default `position="static"` only optical padding applies. Pair with `variant="glass"` for frosted chrome.
- Scroll-aware framing (`.vd-navbar-scrolled`) engages automatically for `variant="glass"` and `variant="transparent"` via `useNavbarGlassScroll` once `window.scrollY` exceeds `scrollThreshold` (defaults to the navbar's height or `60`).
- Below the breakpoint, clicking `.vd-nav-link` inside `.vd-navbar-dropdown` toggles its `.vd-navbar-dropdown-menu` instead of closing the drawer; plain `.vd-nav-link` clicks close the mobile drawer when `closeOnNavigate` is `true` (default).
- Exposes `isOpen`, `open()`, `close(returnFocus?)`, and `toggle()` via template ref (`Escape` closes and returns focus to the toggle button).

## Minimal example

```vue
<script setup lang="ts">
import { VdButton, VdNavbar } from "@vanduo-oss/vd3";
</script>

<template>
  <VdNavbar variant="glass" position="sticky" float>
    <template #brand>
      <a href="/">Vanduo</a>
    </template>

    <ul class="vd-navbar-nav">
      <li><a class="vd-nav-link active" href="#overview">Overview</a></li>
      <li><a class="vd-nav-link" href="#docs">Docs</a></li>
    </ul>

    <template #actions>
      <VdButton size="sm">Get started</VdButton>
    </template>
  </VdNavbar>
</template>
```
