---
name: vd-color-rosette
export: VdColorRosette
docs: https://vd3.vanduo.dev/components/color-rosette.md
---

<!-- api:begin (generated — do not edit) -->
# VdColorRosette

`import { VdColorRosette } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `options` | `readonly ColorRosetteOption[]` | Yes | — |
| `modelValue` | `string \| undefined` | No | — |
| `shape` | `"dot" \| "blade" \| undefined` | No | `"blade"` is the flared Fibonacci paddle. `"dot"` is the compact ring. |
| `legend` | `string \| undefined` | No | Hub caption, for example "Primary · 24". |
| `ariaLabel` | `string` | Yes | — |
| `hovered` | `string \| null \| undefined` | No | Optional hovered value owned by the parent (Studio preview). |

## Emits

| Event | Payload |
| --- | --- |
| `leave` | `—` |
| `update:modelValue` | `value: string` |
| `hover` | `value: string` |

## Slots

None.

## Exported Types

- `ColorRosetteOption`: `ColorRosetteOption`
<!-- api:end -->

## Usage & gotchas

- `ariaLabel` is required (`role="radiogroup"`); options render as `role="radio"` buttons with roving `tabindex`, supporting `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown` (wrapping) plus `Home`/`End`.
- When `modelValue` is `""` or not found in `options`, the first option is shown as checked and tabbable in the UI without emitting `update:modelValue` until the user selects one.
- `shape="blade"` (default) renders flared SVG paddles with radial labels; `shape="dot"` renders a compact circular ring without paddles or item labels, relying on the center hub and each button's `aria-label`.
- Hovering an item emits `hover(value)` without committing `update:modelValue`; bind `:hovered` alongside `@hover` and `@leave` to preview hovered swatches in the center hub.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdColorRosette, type ColorRosetteOption } from "@vanduo-oss/vd3";

const options: ColorRosetteOption[] = [
  { value: "blue", label: "Blue", color: "#4c6ef5" },
  { value: "teal", label: "Teal", color: "#12b886" },
  { value: "amber", label: "Amber", color: "#fab005" },
  { value: "crimson", label: "Crimson", color: "#fa5252" },
];

const selected = ref("blue");
const hovered = ref<string | null>(null);
</script>

<template>
  <VdColorRosette
    v-model="selected"
    :options="options"
    :hovered="hovered"
    legend="Primary · 4"
    aria-label="Accent color"
    @hover="hovered = $event"
    @leave="hovered = null"
  />
</template>
```
