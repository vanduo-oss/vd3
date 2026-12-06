---
name: vd-transfer
export: VdTransfer
docs: https://vd3.vanduo.dev/components/transfer.md
---

<!-- api:begin (generated — do not edit) -->
# VdTransfer

`import { VdTransfer } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `items` | `TransferItem[]` | Yes | — |

## Emits

None.

## Slots

None.

## Exposed

| Member | Signature | Description |
| --- | --- | --- |
| `getSelected` | `() => string[]` | — |
<!-- api:end -->

## Usage & gotchas

- Uncontrolled stateful dual-list picker: `props.items` is cloned into internal `sourceData` once on setup (later `items` prop updates are not synced, and there is no `v-model`).
- Read moved item IDs via template ref (`transferRef.value?.getSelected()`) or by listening for the bubbling native `transfer:change` `CustomEvent` (`event.detail` has `{ selected: string[], available: string[] }`).
- Provides per-panel case-insensitive label search, multi-select checkboxes (`role="listbox"`, `aria-multiselectable="true"`), and `.is-selected` item state.
- Pair `@transfer:change` directly on `<VdTransfer>` (or an ancestor) to sync moved IDs into form state.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdTransfer } from "@vanduo-oss/vd3";

const transfer = ref<InstanceType<typeof VdTransfer> | null>(null);
const items = [
  { id: "read", label: "Read" },
  { id: "write", label: "Write" },
  { id: "admin", label: "Admin" },
];

const onChange = (e: CustomEvent<{ selected: string[]; available: string[] }>) => {
  console.log("Selected IDs:", e.detail.selected);
};
</script>

<template>
  <VdTransfer ref="transfer" :items="items" @transfer:change="onChange" />
</template>
```
