---
name: use-tabs
export: useTabs
docs: https://vd3.vanduo.dev/components/tabs.md
---

<!-- api:begin (generated — do not edit) -->
# useTabs

Module: `src/composables/useTabs.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useTabs` | `(root: Ref<HTMLElement \| null, HTMLElement \| null>) => UseTabsController` | Ports framework/js/components/tabs.js — wires every `.vd-tabs`/`[data-tabs]` container inside `root` with the full vanilla tab behavior: tablist/tab/ tabpanel ARIA (`role="tablist"` on `.vd-tab-list`, `role="tab"` + `aria-selected` + roving tabindex on `.vd-tab-link`/`[data-tab]` links, `role="tabpanel"` + `aria-labelledby` on panes, generated ids and `aria-controls` back-links), click and Enter/Space activation skipping `disabled` tabs, orientation-aware arrow keys (ArrowLeft/ArrowRight horizontal, ArrowUp/ArrowDown on `.vd-tabs-vertical`) plus Home/End — moving focus AND activation with wrap-around while skipping disabled tabs — three-way pane resolution (`[data-tab-pane]` attribute, then id, then index), `.is-active` state classes on the tab, its `.vd-tab-item` parent, and the pane, auto-activation of the first tab when none is active at mount, and a bubbling `tab:change` CustomEvent with `{ tab, pane, tabId }`. Selectors match the framework's dual convention as a non-breaking superset: containers `.vd-tabs, [data-tabs]`, tab links `.vd-tab-link, [data-tab]`, and panes `.vd-tab-pane, [data-tab-pane]`. Existing class-only markup keeps working; attribute-only markup is now wired identically. Dropped vanilla-layer concepts: document-wide auto-init, the instances registry, and `Vanduo.register`. Teardown removes exactly this instance's listeners. |

## Types

- `UseTabsController`: `UseTabsController` — Controller returned by `useTabs` (vd3 extension — the old shim returned `void`, so call sites that discard the result port unchanged).
<!-- api:end -->

## Usage & gotchas

- **Required markup & dual selectors**: Inside `root.value`, containers match `.vd-tabs` / `[data-tabs]`, tab lists match `.vd-tab-list` / `[role="tablist"]`, links match `.vd-tab-link` / `[data-tab]`, and panes match `.vd-tab-pane` / `[data-tab-pane]`. Both a tab list and at least one tab link are required for wiring; nested `.vd-tabs` containers are isolated via `closest()`.
- **Three-way pane resolution & auto-activation**: A tab resolves its `tabId` from `data-tab-target`, `data-tab`, `href` hash, or `tab-<index>`, then matches panes by `[data-tab-pane="<tabId>"]`, `[id="<tabId>"]`, or index. If no tab has `.is-active` on mount, the first tab is activated automatically.
- **Keyboard, disabled tabs & events**: `ArrowLeft`/`ArrowRight` (or `ArrowUp`/`ArrowDown` on `.vd-tabs-vertical`), `Home`/`End`, and `Enter`/`Space` skip `.disabled` / `[disabled]` tabs, update `.is-active` (including `.vd-tab-item` parent) and ARIA attributes, and dispatch a bubbling `tab:change` event (`{ tab, pane, tabId }`).
- **Dynamic updates, `show()` & teardown**: Listeners are delegated per container so `v-for` updates keep working; call `refresh()` after adding new tab containers or links that need ARIA wiring, or `show(indexOrEl, container?)` to switch tabs programmatically. `onUnmounted` removes only this instance's listeners.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useTabs } from "@vanduo-oss/vd3";

const root = ref<HTMLElement | null>(null);
const { show } = useTabs(root);
</script>

<template>
  <div ref="root">
    <div class="vd-tabs">
      <div class="vd-tab-list">
        <button type="button" class="vd-tab-link is-active" data-tab="overview">Overview</button>
        <button type="button" class="vd-tab-link" data-tab="details">Details</button>
      </div>
      <div class="vd-tab-pane is-active" data-tab-pane="overview">Overview content</div>
      <div class="vd-tab-pane" data-tab-pane="details">Details content</div>
    </div>
    <button type="button" @click="show(1)">Jump to Details</button>
  </div>
</template>
```
