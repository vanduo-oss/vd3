---
name: vd-toast
export: VdToast
docs: https://vd3.vanduo.dev/components/toast.md
---

<!-- api:begin (generated — do not edit) -->
# VdToast

`import { VdToast } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `toast` | `ToastEntry` | Yes | — |

## Emits

| Event | Payload |
| --- | --- |
| `dismiss` | `id: string` |

## Slots

None.
<!-- api:end -->

## Usage & gotchas

- Presentational item rendered by `VdToastContainer` for each `ToastEntry`; in normal app code, mount `<VdToastContainer />` and trigger toasts with `useToast()` instead of instantiating `VdToast` directly.
- Handles its own enter frame (`.is-visible`), auto-dismiss countdown (`duration > 0`), hover pause/resume (`mouseenter`/`mouseleave`), optional progress bar (`showProgress && duration > 0`), and exit (`transitionend` + `400ms` fallback before emitting `dismiss`).
- Set `duration: 0` (or negative) for a sticky toast with no auto-dismiss timer or progress bar; set `dismissible: false` to hide the close button.
- Announces updates politely via `role="status"` and `aria-live="polite"`.

## Minimal example

```vue
<script setup lang="ts">
import { VdToast, type ToastEntry } from "@vanduo-oss/vd3";

const entry: ToastEntry = {
  id: "toast-1",
  message: "Profile updated",
  type: "success",
  duration: 4000,
  position: "top-right",
  dismissible: true,
  showProgress: true,
  solid: false,
};

const onDismiss = (id: string) => {
  console.log("Dismissed:", id);
};
</script>

<template>
  <VdToast :toast="entry" @dismiss="onDismiss" />
</template>
```
