<script setup lang="ts">
import { computed, useId } from "vue";

type Size = "sm" | "md" | "lg";
type Variant =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "info";

interface Props {
  modelValue: boolean;
  label?: string;
  disabled?: boolean;
  size?: Size;
  variant?: Variant;
  name?: string;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  label: "",
  disabled: false,
  size: "md",
  variant: "primary",
  name: "",
  id: "",
});

const emit = defineEmits<{ "update:modelValue": [value: boolean] }>();

const autoId = useId();
const fieldId = (): string => props.id || props.name || autoId;

const sizeClass = computed(() =>
  props.size !== "md" ? `vd-form-switch-${props.size}` : null,
);
const variantClass = computed(() =>
  props.variant !== "primary" ? `vd-form-switch-${props.variant}` : null,
);

const onChange = (event: Event): void => {
  emit("update:modelValue", (event.target as HTMLInputElement).checked);
};
</script>

<template>
  <label
    class="vd-form-switch"
    :class="[sizeClass, variantClass]"
    :for="fieldId()"
  >
    <input
      :id="fieldId()"
      type="checkbox"
      class="vd-form-switch-input"
      role="switch"
      :name="name"
      :checked="modelValue"
      :disabled="disabled"
      @change="onChange"
    />
    <span class="vd-form-switch-label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
