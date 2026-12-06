---
name: vd-tree
export: VdTree
docs: https://vd3.vanduo.dev/components/tree.md
---

<!-- api:begin (generated — do not edit) -->
# VdTree

`import { VdTree } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `nodes` | `TreeNode[]` | Yes | — |
| `checkbox` | `boolean \| undefined` | No | — |
| `cascade` | `boolean \| undefined` | No | — |
| `animated` | `boolean \| undefined` | No | — |
| `duration` | `number \| undefined` | No | — |

## Emits

None.

## Slots

None.

## Exposed

| Member | Signature | Description |
| --- | --- | --- |
| `getChecked` | `() => string[]` | — |
<!-- api:end -->

## Usage & gotchas

- Clones `props.nodes` into internal `reactive` state once at setup (no `v-model` and no Vue emits; replacing `props.nodes` later does not reset the tree).
- Read checked IDs (falling back to `node.label` when `node.id` is omitted) via `treeRef.value?.getChecked()`, or listen for bubbling native `tree:check` (`detail: { checked, node }`) and `tree:toggle` (`detail: { id, open }`) `CustomEvent`s.
- `cascade` defaults to `true`, propagating parent check/uncheck down to all descendants (there is no indeterminate tri-state); pass `:cascade="false"` for independent node checkboxes.
- Built-in `role="tree"` keyboard navigation: `ArrowUp`/`ArrowDown` move focus between visible rows and `ArrowLeft`/`ArrowRight` collapse/expand the focused branch.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdTree } from "@vanduo-oss/vd3";

const tree = ref<InstanceType<typeof VdTree> | null>(null);
const nodes = [
  {
    id: "docs",
    label: "Docs",
    open: true,
    children: [
      { id: "intro", label: "Intro" },
      { id: "api", label: "API" },
    ],
  },
];

const onCheck = (e: CustomEvent<{ checked: string[]; node?: string }>) => {
  console.log("Checked:", e.detail.checked);
};
</script>

<template>
  <VdTree ref="tree" :nodes="nodes" checkbox @tree:check="onCheck" />
</template>
```
