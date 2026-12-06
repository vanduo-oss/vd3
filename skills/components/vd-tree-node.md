---
name: vd-tree-node
export: VdTreeNode
docs: https://vd3.vanduo.dev/components/tree.md
---

<!-- api:begin (generated — do not edit) -->
# VdTreeNode

`import { VdTreeNode } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `node` | `TreeNode` | Yes | — |
| `checkbox` | `boolean` | Yes | — |
| `animated` | `boolean \| undefined` | No | — |
| `duration` | `number \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `check` | `node: TreeNode, checked: boolean` |
| `toggle` | `node: TreeNode` |

## Slots

None.

## Exported Types

- `TreeNode`: `TreeNode`
<!-- api:end -->

## Usage & gotchas

- Internal recursive `role="treeitem"` component used by `VdTree` (renders child nodes inside `<ul class="vd-tree-children" role="group">` wrapped in `VdExpandTransition`); most apps should use `VdTree` instead.
- Clicking the expand toggle mutates `props.node.open` in place before emitting `toggle`, so `node` must be a mutable reactive object (not frozen or readonly).
- Checkbox clicks emit `check(node, checked)` without mutating `node.checked` or cascading to descendants—the parent owns updating `node.checked` and child state.
- Expects to sit inside a semantic `role="tree"` / `<ul>` list container if rendered standalone.

## Minimal example

```vue
<script setup lang="ts">
import { reactive } from "vue";
import { VdTreeNode, type TreeNode } from "@vanduo-oss/vd3";

const node = reactive<TreeNode>({
  id: "src",
  label: "src",
  open: true,
  checked: false,
  children: [{ id: "main", label: "main.ts", checked: false }],
});

const onCheck = (target: TreeNode, checked: boolean) => {
  target.checked = checked;
};
</script>

<template>
  <ul role="tree" class="vd-tree">
    <VdTreeNode :node="node" :checkbox="true" @check="onCheck" />
  </ul>
</template>
```
