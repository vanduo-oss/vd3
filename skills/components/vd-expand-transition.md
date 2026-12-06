---
name: vd-expand-transition
export: VdExpandTransition
docs: https://vd3.vanduo.dev/core/motion.md
---

<!-- api:begin (generated — do not edit) -->
# VdExpandTransition

`import { VdExpandTransition } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `duration` | `number \| { enter?: number \| undefined; leave?: number \| undefined; } \| undefined` | No | Explicit duration in ms, or { enter?: number, leave?: number }. If omitted, reads CSS var --vd-expand-duration or adaptive fib. |
| `animated` | `boolean \| undefined` | No | Whether animation is enabled on this component instance (default true). |
| `appear` | `boolean \| undefined` | No | Whether to animate on initial mount (default false). |

## Emits

| Event | Payload |
| --- | --- |
| `before-enter` | `el: Element` |
| `after-enter` | `el: Element` |
| `enter-cancelled` | `el: Element` |
| `before-leave` | `el: Element` |
| `after-leave` | `el: Element` |
| `leave-cancelled` | `el: Element` |

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |
<!-- api:end -->

## Usage & gotchas

- Uses `<Transition :css="false">` and the Web Animations API (`el.animate`) to transition `height` (`0px` ↔ `scrollHeight`) and `opacity`, clearing inline styles on finish or cancellation.
- Wrap a single conditional element (`v-if` or `v-show`); avoid vertical margins on the transitioned child itself (put spacing on inner elements) so `scrollHeight` matches the full visual height.
- `duration` accepts a number or `{ enter?, leave? }` in ms, otherwise falling back to `--vd-expand-duration` or `fibDurationForHeight`; `data-motion="reduce"` switches to an `89ms` opacity-only fade, while `data-motion="off"` or `:animated="false"` skips animation.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdButton, VdExpandTransition } from "@vanduo-oss/vd3";

const open = ref(false);
</script>

<template>
  <VdButton variant="secondary" @click="open = !open">
    {{ open ? "Hide details" : "Show details" }}
  </VdButton>

  <VdExpandTransition>
    <div v-show="open">
      <p>Smoothly expanded content panel.</p>
    </div>
  </VdExpandTransition>
</template>
```
