---
name: use-toast
export: useToast
docs: https://vd3.vanduo.dev/components/toast.md
---

<!-- api:begin (generated — do not edit) -->
# useToast

Module: `src/composables/useToast.ts` (re-exported from `@vanduo-oss/vd3`).

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `useToastStore` | `() => { queue: ToastEntry[]; show: (options: string \| ToastOptions, type?: ToastType \| ToastOptions \| undefined, duration?: number \| undefined) => string; dismiss: (id: string) => void; success: (message: string, opts?: ToastOptions \| undefined) => string; error: (message: string, opts?: ToastOptions \| undefined) => string; warning: (message: string, opts?: ToastOptions \| undefined) => string; info: (message: string, opts?: ToastOptions \| undefined) => string; }` | The toast singleton — same documented members as the old store (`queue`, `show`, `dismiss`, `success`, `error`, `warning`, `info`). BREAKING vs old |
| `useToast` | `() => { show: (options: string \| ToastOptions, type?: ToastType \| ToastOptions \| undefined, duration?: number \| undefined) => string; dismiss: (id: string) => void; success: (message: string, opts?: ToastOptions \| undefined) => string; error: (message: string, opts?: ToastOptions \| undefined) => string; warning: (message: string, opts?: ToastOptions \| undefined) => string; info: (message: string, opts?: ToastOptions \| undefined) => string; queue: ToastEntry[]; }` | — |

## Types

- `ToastType`: `ToastType`
- `ToastPosition`: `ToastPosition`
- `ToastEntry`: `ToastEntry`
- `ToastOptions`: `ToastOptions`
<!-- api:end -->

## Usage & gotchas

- **Requires a mounted toast container**: `useToast()` (and `useToastStore()`) only manages the reactive `queue` array (`duration: 5000`, `position: "top-right"`, `dismissible: true`, `showProgress: true`, `solid: false`). Render `<VdToastContainer />` in your app shell to display and auto-dismiss queued entries.
- **Flexible `show()` signatures**: Accepts `show("msg")`, `show("msg", "success", 3000)`, `show("msg", { title, position })`, or `show({ message, type, ... })`, plus shorthand helpers `success`, `error`, `warning`, `info`; every call returns the generated toast `id` for `dismiss(id)`.
- **SSR caveat (process-global state)**: `queue` is a module-level `reactive<ToastEntry[]>([])` singleton and `show()` is not guarded against SSR. Only trigger toasts on the client (e.g., event handlers or `onMounted`) so server requests do not share queued toasts.
- **No store meta-API**: Unlike the legacy store, `$patch`, `$subscribe`, `$reset`, and devtools hooks are not present on `useToastStore()`.

## Minimal example

```vue
<script setup lang="ts">
import { useToast } from "@vanduo-oss/vd3";

const toast = useToast();

function notifySaved() {
  const id = toast.success("Settings saved", { duration: 3000, position: "bottom-right" });
  // Optional manual dismissal:
  // toast.dismiss(id);
  void id;
}
</script>

<template>
  <button type="button" class="vd-btn" @click="notifySaved">Save</button>
</template>
```
