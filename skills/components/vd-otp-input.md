---
name: vd-otp-input
export: VdOtpInput
docs: https://vd3.vanduo.dev/components/forms.md
---

<!-- api:begin (generated — do not edit) -->
# VdOtpInput

`import { VdOtpInput } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `modelValue` | `string` | Yes | — |
| `length` | `number \| undefined` | No | — |
| `disabled` | `boolean \| undefined` | No | — |
| `name` | `string \| undefined` | No | — |
| `id` | `string \| undefined` | No | — |
| `labelledBy` | `string \| undefined` | No | — |

## Emits

| Event | Payload |
| --- | --- |
| `update:modelValue` | `value: string` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Numeric-only OTP input (`inputmode="numeric"`): non-digits are stripped on input and paste, keeping the last entered digit per cell or distributing pasted digits across consecutive cells.
- Emits the joined string via `v-model` (`update:modelValue`) on every change; auto-advances focus on digit entry and focuses the previous cell on `Backspace` when the current cell is empty.
- Sets `autocomplete="one-time-code"` on the first cell (`index === 0`) and `"off"` on subsequent cells so OS/browser SMS autofill populates the code cleanly from the first cell.
- Renders inside `role="group"` with per-cell `aria-label="Digit N of M"`; pass `labelled-by` referencing an external `<label>` or heading ID so assistive tech announces the group purpose.

## Minimal example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VdOtpInput } from "@vanduo-oss/vd3";

const code = ref("");
</script>

<template>
  <label id="otp-label" class="vd-form-label">Verification code</label>
  <VdOtpInput
    v-model="code"
    :length="6"
    name="otp"
    labelled-by="otp-label"
  />
</template>
```
