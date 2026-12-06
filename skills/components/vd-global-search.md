---
name: vd-global-search
export: VdGlobalSearch
docs: https://vd3.vanduo.dev/components/global-search.md
---

<!-- api:begin (generated — do not edit) -->
# VdGlobalSearch

`import { VdGlobalSearch } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `adapter` | `GlobalSearchAdapter` | Yes | — |
| `minQueryLength` | `number \| undefined` | No | Read once on mount, like the rest of the composable's options. Re-key the component to change them. |
| `debounceMs` | `number \| undefined` | No | — |
| `shortcut` | `GlobalSearchShortcutOptions \| undefined` | No | — |
| `ai` | `UseGlobalSearchAiOptions \| undefined` | No | — |
| `aiEnabled` | `boolean \| undefined` | No | Bind to take control of the AI toggle: the component then renders from this value and reports changes through `update:aiEnabled` instead of flipping its own state. Leave unbound to let `ai` own the initial value. |
| `showAiToggle` | `boolean \| undefined` | No | — |
| `progressMessage` | `string \| undefined` | No | — |
| `placeholder` | `string \| undefined` | No | — |
| `dialogLabel` | `string \| undefined` | No | — |
| `inputLabel` | `string \| undefined` | No | — |
| `resultsLabel` | `string \| undefined` | No | — |
| `emptyTitle` | `string \| undefined` | No | — |
| `emptyText` | `string \| undefined` | No | — |
| `hintText` | `string \| undefined` | No | — |
| `searchingText` | `string \| undefined` | No | — |
| `aiToggleLabel` | `string \| undefined` | No | — |
| `openEventName` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `select` | `hit: GlobalSearchHit` |
| `close` | `—` |
| `search` | `query: string, hits: GlobalSearchHit[]` |
| `open` | `—` |
| `update:aiEnabled` | `enabled: boolean` |

## Slots

| Slot | Signature |
| --- | --- |
| `ai-notice` | `((props: {}) => any) \| undefined` |

## Exposed

| Member | Signature | Description |
| --- | --- | --- |
| `open` | `() => void` | — |
| `close` | `() => void` | — |
| `runNow` | `() => Promise<void>` | — |
<!-- api:end -->

## Usage & gotchas

- `minQueryLength`, `debounceMs`, `shortcut`, and `ai` are read once on mount by `useGlobalSearch` — re-key the component (`:key`) to change them (`progressMessage` is live-reactive).
- Teleports its overlay and modal to `<body>` after mount for SSR safety; open it via `Cmd/Ctrl+K` or `/` (outside editable fields when `shortcut` is enabled), by dispatching the `openEventName` window event (default `"vd:open-search"`), or via the exposed `open()` ref method.
- Clicking a hit or pressing `Enter` emits `select` with the `GlobalSearchHit` without navigating automatically — handle routing inside `@select`. Results are grouped by `GlobalSearchHit.categoryPath`.
- Bind `v-model:aiEnabled` to control the AI switch from the parent (initial sync happens in `onMounted` so `adapter.warmup` does not run during SSR); leave `aiEnabled` unbound to let `ai.defaultEnabled` / `ai.persistKey` manage it.
- Shows an on-device AI processing notice (`#ai-notice`, linked via `aria-describedby`) whenever AI search is enabled; override `#ai-notice` if your `adapter` calls a remote AI API, or pass `:show-ai-toggle="false"` to hide the toggle.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import {
  VdButton,
  VdGlobalSearch,
  type GlobalSearchAdapter,
  type GlobalSearchHit,
} from "@vanduo-oss/vd3";

const searchRef = ref<InstanceType<typeof VdGlobalSearch> | null>(null);

const pages: GlobalSearchHit[] = [
  {
    id: "buttons",
    title: "Button",
    route: "/components/button",
    icon: "plus",
    category: "Components",
    categoryPath: "Components › Core",
  },
];

const adapter: GlobalSearchAdapter = {
  async search(query) {
    const q = query.trim().toLowerCase();
    return pages.filter((item) => item.title.toLowerCase().includes(q));
  },
};

function onSelect(hit: GlobalSearchHit): void {
  window.location.assign(hit.route);
}
</script>

<template>
  <VdButton @click="searchRef?.open()">Search</VdButton>
  <VdGlobalSearch ref="searchRef" :adapter="adapter" @select="onSelect" />
</template>
```
