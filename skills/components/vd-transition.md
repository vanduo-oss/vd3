---
name: vd-transition
export: VdTransition
docs: https://vd3.vanduo.dev/core/motion.md
---

<!-- api:begin (generated — do not edit) -->
# VdTransition

`import { VdTransition } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | `TransitionPreset \| undefined` | No | Transition preset name (default 'fade'). |
| `duration` | `number \| undefined` | No | Custom duration in ms override for this transition. |
| `animated` | `boolean \| undefined` | No | Whether animation is enabled on this instance (default true). |
| `appear` | `boolean \| undefined` | No | Animate on initial mount (default false). |
| `mode` | `"out-in" \| "in-out" \| undefined` | No | Transition mode: 'out-in' or 'in-out'. |

## Emits

| Event | Payload |
| --- | --- |
| `before-enter` | `el: Element` |
| `after-enter` | `el: Element` |
| `before-leave` | `el: Element` |
| `after-leave` | `el: Element` |

## Slots

| Slot | Signature |
| --- | --- |
| `default` | `((props: {}) => any) \| undefined` |

## Exposed

| Member | Signature | Description |
| --- | --- | --- |
| `transitionName` | `ComputedRef<string \| undefined>` | — |

## Exported Types

- `TransitionPreset`: `TransitionPreset`
<!-- api:end -->

## Usage & gotchas

- Thin wrapper around Vue `<Transition>` supporting presets `"fade"` (default), `"scale"`, `"slide-up"`, `"slide-down"`, `"slide-left"`, and `"slide-right"` (mapped to `vd-<name>` classes).
- Automatically disables animation (`transitionName` becomes `undefined`) when `:animated="false"` or when global `useReducedMotion().off` is active.
- When `duration` (ms) is passed, `--vd-transition-duration` is applied inline before enter/leave and cleared after enter/leave.
- Because it wraps Vue `<Transition>`, the default slot must contain a single root element (use `v-if`/`v-show` or distinct `:key` values to trigger transitions).

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdTransition } from "@vanduo-oss/vd3";

const open = ref(true);
</script>

<template>
  <button type="button" @click="open = !open">Toggle</button>
  <VdTransition name="slide-up" :duration="200">
    <div v-if="open" class="vd-card">Animated content</div>
  </VdTransition>
</template>
```
