---
name: vd-stepper
export: VdStepper
docs: https://vd3.vanduo.dev/components/stepper.md
---

<!-- api:begin (generated — do not edit) -->
# VdStepper

`import { VdStepper } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `number \| undefined` | No | Zero-based active step. |
| `steps` | `readonly StepperStep[]` | Yes | — |
| `orientation` | `"horizontal" \| "vertical" \| undefined` | No | — |
| `clickable` | `boolean \| undefined` | No | — |
| `animated` | `boolean \| undefined` | No | — |
| `variant` | `"primary" \| "success" \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `change` | `payload: { current: number; previous: number; total: number; }` |
| `update:modelValue` | `step: number` |

## Slots

None.

## Exposed

| Member | Signature | Description |
| --- | --- | --- |
| `next` | `() => void` | — |
| `prev` | `() => void` | — |
| `setStep` | `(index: number) => void` | — |

## Exported Types

- `StepperStep`: `StepperStep`
<!-- api:end -->

## Usage & gotchas

- `modelValue` is zero-based (default `0`) and clamped to `[0, steps.length - 1]`; step circles render a `check` icon for completed steps (`i < current`), `warning` for unreached `error` steps (`step.error && i >= current`), `step.icon` if set, or the 1-based step number.
- `clickable` (default `false`) enables click and keyboard (`Enter`, `Space`, `Arrow*`, `Home`, `End`) navigation and sets `tabindex="0"` on step items; `disabled` steps are skipped by both clicks and arrow navigation.
- Exposes `next()`, `prev()`, and `setStep(index)` via template `ref` for external wizard controls, and emits both `update:modelValue` and `change` (`{ current, previous, total }`).
- `animated` uses an `IntersectionObserver` (with `prefers-reduced-motion: reduce` fallback) to apply `.is-revealed` on viewport entry, while step changes compute directional `--vd-stepper-circle-delay` and `--vd-stepper-rail-delay` styles.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdButton, VdInline, VdStack, VdStepper, type StepperStep } from "@vanduo-oss/vd3";

const step = ref(0);
const stepperRef = ref<InstanceType<typeof VdStepper> | null>(null);
const steps: StepperStep[] = [
  { id: "account", label: "Account", description: "Create credentials" },
  { id: "profile", label: "Profile" },
  { id: "confirm", label: "Confirm" },
];
</script>

<template>
  <VdStack gap="fib-13">
    <VdStepper ref="stepperRef" v-model="step" :steps="steps" clickable />
    <VdInline gap="fib-5">
      <VdButton variant="secondary" @click="stepperRef?.prev()">Back</VdButton>
      <VdButton @click="stepperRef?.next()">Next</VdButton>
    </VdInline>
  </VdStack>
</template>
```
