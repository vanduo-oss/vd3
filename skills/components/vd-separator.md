---
name: vd-separator
export: VdSeparator
docs: https://vd3.vanduo.dev/components/separator.md
---

<!-- api:begin (generated — do not edit) -->
# VdSeparator

`import { VdSeparator } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `vertical` | `boolean \| undefined` | No | Render a vertical divider (for use inside a flex row). |
| `variant` | `"line" \| "gradient" \| undefined` | No | Semantic primary-to-info gradient; line remains the default. |
| `label` | `string \| undefined` | No | Optional centered label (horizontal only). |

## Emits

None.

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Renders `<hr class="vd-separator">` by default, or `<div class="vd-separator vd-separator-labeled" role="separator">` with `<span class="vd-separator-label">` when `label` is set and `vertical` is `false`.
- `label` is ignored when `vertical` is `true`—labeled dividers are horizontal-only.
- Vertical mode (`vertical="true"`) sets `aria-orientation="vertical"` and expects a flex/grid row parent (such as `VdInline` or a flex container) with an explicit or content-driven height so the rule is visible.
- `variant="gradient"` adds `.vd-separator-gradient` (primary-to-info gradient) while keeping the same `separator` semantics.

## Minimal example

```vue
<script setup lang="ts">
import { VdSeparator, VdStack } from "@vanduo-oss/vd3";
</script>

<template>
  <VdStack gap="fib-8">
    <p>Continue with email</p>
    <VdSeparator label="or" variant="gradient" />
    <p>Sign in with SSO</p>
  </VdStack>
</template>
```
