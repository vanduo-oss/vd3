---
name: vd-footer
export: VdFooter
docs: https://vd3.vanduo.dev/components/footer.md
---

<!-- api:begin (generated — do not edit) -->
# VdFooter

`import { VdFooter } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `columns` | `4 \| 2 \| 3 \| undefined` | No | — |
| `dark` | `boolean \| undefined` | No | — |
| `size` | `"sm" \| "lg" \| undefined` | No | — |

## Emits

None.

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
| `copyright` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Renders a semantic `<footer class="vd-footer">` with an inner `.vd-footer-container`; passing `columns` (`2 | 3 | 4`) turns `.vd-footer-container` into a responsive CSS grid (`1` column below `768px`, `columns` tracks above).
- In multi-column layouts, wrap each column in `.vd-footer-section` (and pair with `.vd-footer-heading`, `.vd-footer-list`, and `.vd-footer-link`) so each block maps cleanly to a grid column.
- The `#copyright` slot renders inside `.vd-footer-copyright` spanning all columns (`grid-column: 1 / -1`) at the bottom of the container and is omitted when unused.
- `dark` forces dark footer colors regardless of active theme; `size` (`"sm" | "lg"`) adjusts vertical padding.

## Minimal example

```vue
<script setup lang="ts">
import { VdFooter } from "@vanduo-oss/vd3";
</script>

<template>
  <VdFooter :columns="3" dark>
    <div class="vd-footer-section">
      <h3 class="vd-footer-heading">Product</h3>
      <ul class="vd-footer-list">
        <li class="vd-footer-list-item">
          <a href="/docs" class="vd-footer-link">Docs</a>
        </li>
      </ul>
    </div>
    <div class="vd-footer-section">
      <h3 class="vd-footer-heading">Community</h3>
      <ul class="vd-footer-list">
        <li class="vd-footer-list-item">
          <a href="/github" class="vd-footer-link">GitHub</a>
        </li>
      </ul>
    </div>
    <div class="vd-footer-section">
      <h3 class="vd-footer-heading">Legal</h3>
      <ul class="vd-footer-list">
        <li class="vd-footer-list-item">
          <a href="/license" class="vd-footer-link">MIT License</a>
        </li>
      </ul>
    </div>
    <template #copyright>2026 Vanduo. MIT License.</template>
  </VdFooter>
</template>
```
