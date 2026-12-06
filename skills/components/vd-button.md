---
name: vd-button
export: VdButton
docs: https://vd3.vanduo.dev/components/button.md
---

<!-- api:begin (generated — do not edit) -->
# VdButton

`import { VdButton } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `variant` | `Variant \| undefined` | No | — |
| `size` | `Size \| undefined` | No | — |
| `loading` | `boolean \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |
| `ring` | `boolean \| undefined` | No | — |
| `outline` | `boolean \| undefined` | No | — |
| `block` | `boolean \| undefined` | No | — |
| `icon` | `boolean \| undefined` | No | — |
| `circle` | `boolean \| undefined` | No | Round target for icon buttons (pair with `icon`). |
| `active` | `boolean \| undefined` | No | Persistent selected look (.is-active). |
| `pressed` | `boolean \| undefined` | No | Toggle semantics: renders aria-pressed (true/false) when set. |
| `value` | `string \| number \| undefined` | No | Segmented-selection token inside a VdButtonGroup with a v-model. |
| `type` | `"button" \| "submit" \| "reset" \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `click` | `event: MouseEvent` |

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Defaults to `type="button"` (not `"submit"`), `variant="primary"`, and `size="md"` (no size modifier class is emitted for `"md"`). Pass `type="submit"` explicitly inside forms.
- `variant` extends `StatusVariant` with `"ghost"`, `"ink"`, and `"neutral"`. `outline` + `"neutral"` emits `.vd-btn-outline` without a color tint; `"ink"` is its own variant rather than an `outline` or `ring` flag.
- `loading` sets `disabled`, `aria-busy="true"`, renders `<span class="vd-btn-spinner" aria-hidden="true" />`, and suppresses `@click` emissions (same click suppression when `disabled` is `true`).
- `pressed` defaults to `undefined` so `aria-pressed` is omitted unless explicitly boolean or driven by a parent segmented `VdButtonGroup` via `value` (note `value` is never rendered as a DOM `value` attribute).
- Pair `icon` with `circle` for round icon-only buttons, and add an explicit `aria-label` when there is no visible text.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdButton } from "@vanduo-oss/vd3";

const saving = ref(false);
const onSave = (): void => {
  saving.value = true;
};
</script>

<template>
  <VdButton :loading="saving" @click="onSave">Save</VdButton>
  <VdButton variant="secondary" outline>Cancel</VdButton>
</template>
```
