---
name: vd-rating
export: VdRating
docs: https://vd3.vanduo.dev/components/rating.md
---

<!-- api:begin (generated — do not edit) -->
# VdRating

`import { VdRating } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `number` | Yes | — |
| `max` | `number \| undefined` | No | — |
| `size` | `"sm" \| "lg" \| undefined` | No | — |
| `readonly` | `boolean \| undefined` | No | — |
| `name` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `change` | `value: number` |
| `update:modelValue` | `value: number` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Fractional `modelValue` values (e.g., `3.5`) render `.is-active` for whole stars and `.is-half` for the partial star; interactive clicks and arrow keys emit integer values from `1` to `max` (default `5`).
- Implements `role="radiogroup"` (`aria-label="Rating"`) with roving `tabindex` (`0` on the selected star or first star when `0`, `-1` elsewhere), `ArrowRight`/`ArrowUp`/`ArrowLeft`/`ArrowDown` stepping within `[1, max]`, and `aria-checked="true"` on the single matching star.
- Emits both `update:modelValue` and `change`, and displays the numeric rating in `.vd-rating-value` when `current > 0`.
- `readonly` adds `.vd-rating-readonly`, sets `tabindex="-1"` on all stars, and ignores clicks, hover, and keydown events. Note that `name` is accepted as a prop but no hidden form `<input>` is rendered.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdRating } from "@vanduo-oss/vd3";

const rating = ref(4);
</script>

<template>
  <VdRating v-model="rating" :max="5" size="lg" />
</template>
```
