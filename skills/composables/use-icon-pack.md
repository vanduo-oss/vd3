---
name: use-icon-pack
export: useIconPack
docs: https://vd3.vanduo.dev/core/icons.md
---

<!-- api:begin (generated — do not edit) -->
# useIconPack

Module: `src/composables/useIconPack.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useIconPack` | `() => IconPackApi` | — |
| `BUILTIN_ICON_PACK` | `IconPackDef` | — |
| `getIconPackOptions` | `() => readonly IconPackDef[]` | — |
| `getDefaultIconPack` | `() => string` | — |
| `setDefaultIconPack` | `(key: string) => string` | — |
| `setIconPackOptions` | `(packs: readonly IconPackDef[]) => readonly IconPackDef[]` | — |
| `setIconPack` | `(key: string, options?: { persist?: boolean \| undefined; } \| undefined) => string` | — |
| `resetIconPack` | `(options?: { persist?: boolean \| undefined; } \| undefined) => string` | — |
| `resolveIcon` | `(name: string, options?: IconResolveOptions \| undefined, packOverride?: string \| undefined) => IconRenderResult` | — |

## Types

- `IconSvgSpec`: `IconSvgSpec`
- `IconRenderResult`: `IconRenderResult`
- `IconResolveOptions`: `IconResolveOptions`
- `IconPackDef`: `IconPackDef`
- `IconPackApi`: `IconPackApi`
<!-- api:end -->

## Usage & gotchas

- Module-level singleton icon registry (not tied to component mount/unmount; safe in SSR and `setup()`). Ships with `BUILTIN_ICON_PACK` (`"vanduo"`) and persists the active pack key in `localStorage` under `${getStoragePrefix()}icon-pack` whenever `getThemePersistence()` is enabled.
- Call `setIconPackOptions(packs)` with a non-empty array of valid `IconPackDef` objects (`key`, `name`, `resolve`) during app bootstrap before icons render; `setIconPack(key)` ignores unknown keys and leaves the active pack unchanged.
- Async `pack.load?.()` hooks are deduplicated and increment a reactive revision counter when resolved, so `resolveIcon()` calls inside `computed()` re-evaluate automatically once a pack finishes loading.
- If the active pack's `resolve()` returns `null`, `resolveIcon()` falls back to `BUILTIN_ICON_PACK`.

## Minimal example

```vue
<script setup lang="ts">
import { computed } from "vue";
import { resolveIcon, useIconPack } from "@vanduo-oss/vd3";

const { activePackKey, packs, setIconPack, resetIconPack } = useIconPack();
const icon = computed(() => resolveIcon("sparkles", { bold: true }));
</script>

<template>
  <select :value="activePackKey" @change="setIconPack(($event.target as HTMLSelectElement).value)">
    <option v-for="pack in packs" :key="pack.key" :value="pack.key">
      {{ pack.name }}
    </option>
  </select>
  <button type="button" @click="resetIconPack()">Reset</button>
  <pre>{{ icon }}</pre>
</template>
```
