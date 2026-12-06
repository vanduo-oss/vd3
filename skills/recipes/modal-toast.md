---
name: recipe-modal-toast
export: VdModal, VdToastContainer, useToast
docs: https://vd3.vanduo.dev/components/modal.md
---

# Recipe: Modal + Toast Action Flow

Mount one `<VdToastContainer />` per app, drive `<VdModal v-model:open="open">`, close on Save, announce success via `useToast().success(...)`, and return focus to the trigger.

- Full SFC recipe: [recipes/modal-toast.vue](../../recipes/modal-toast.vue)
