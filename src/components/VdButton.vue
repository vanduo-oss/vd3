<script setup lang="ts">
import { computed, inject } from "vue";
import type { StatusVariant } from "../types";
import { BUTTON_GROUP_KEY } from "./VdButtonGroup.vue";

// Status palette + ghost (no stroke) + ink (fat outline, scheme-aware fill) +
// neutral (quiet pair: ghost-subtle at rest, neutral outline when outlined).
type Variant = StatusVariant | "ghost" | "ink" | "neutral";
type Size = "sm" | "md" | "lg";

interface Props {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  ring?: boolean;
  outline?: boolean;
  block?: boolean;
  icon?: boolean;
  /** Round target for icon buttons (pair with `icon`). */
  circle?: boolean;
  /** Persistent selected look (.is-active). */
  active?: boolean;
  /** Toggle semantics: renders aria-pressed (true/false) when set. */
  pressed?: boolean;
  /** Segmented-selection token inside a VdButtonGroup with a v-model. */
  value?: string | number;
  type?: "button" | "submit" | "reset";
}

const props = withDefaults(defineProps<Props>(), {
  variant: "primary",
  size: "md",
  loading: false,
  disabled: false,
  ring: false,
  outline: false,
  block: false,
  icon: false,
  circle: false,
  active: false,
  // Pin absent optionals to undefined: Vue casts absent Boolean props to
  // false, which would otherwise render aria-pressed="false" on every button.
  pressed: undefined,
  value: undefined,
  type: "button",
});

const emit = defineEmits<{ click: [event: MouseEvent] }>();

// Segmented mode: inside a VdButtonGroup whose modelValue is defined, every
// valued button mirrors the group's single selection.
const group = inject(BUTTON_GROUP_KEY, null);

const segmented = computed(
  () => group !== null && group.segmented.value && props.value !== undefined,
);

const selected = computed(() =>
  segmented.value ? group?.modelValue.value === props.value : false,
);

const ariaPressed = computed<boolean | undefined>(() => {
  if (segmented.value) return selected.value;
  return props.pressed;
});

const classes = computed(() => [
  "vd-btn",
  props.variant === "neutral"
    ? props.outline
      ? "vd-btn-outline"
      : "vd-btn-ghost-subtle"
    : props.outline
      ? "vd-btn-outline"
      : `vd-btn-${props.variant}`,
  props.outline && props.variant !== "neutral"
    ? `vd-btn-outline-${props.variant}`
    : null,
  props.size !== "md" ? `vd-btn-${props.size}` : null,
  props.ring ? "vd-btn-ring" : null,
  props.block ? "vd-btn-block" : null,
  props.icon ? "vd-btn-icon" : null,
  props.circle ? "vd-btn-circle" : null,
  props.active || selected.value ? "is-active" : null,
  props.loading ? "is-loading" : null,
]);

const onClick = (event: MouseEvent): void => {
  if (props.disabled || props.loading) {
    event.preventDefault();
    return;
  }
  if (segmented.value && props.value !== undefined) {
    group?.select(props.value);
  }
  emit("click", event);
};
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    :aria-pressed="ariaPressed"
    :class="classes"
    @click="onClick"
  >
    <span v-if="loading" class="vd-btn-spinner" aria-hidden="true" />
    <slot />
  </button>
</template>
