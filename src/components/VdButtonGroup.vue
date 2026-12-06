<script lang="ts">
import type { InjectionKey, Ref } from "vue";

/**
 * Context a VdButtonGroup provides to its slotted VdButtons.
 *
 * Segmented mode activates when the group's `modelValue` is defined: every
 * child VdButton carrying a `value` then mirrors the selection (via
 * aria-pressed / .is-active) and reports clicks back through `select`, which
 * re-emits `update:modelValue` on the group.
 */
export interface ButtonGroupContext {
  /** True once the group runs in single-select segmented mode. */
  segmented: Ref<boolean>;
  /** Current segmented selection (the raw `modelValue` prop). */
  modelValue: Ref<string | number | undefined>;
  /** Emits `update:modelValue` on the group (skips no-op re-selects). */
  select: (value: string | number) => void;
}

export const BUTTON_GROUP_KEY: InjectionKey<ButtonGroupContext> =
  Symbol("VdButtonGroup");

export interface VdButtonGroupProps {
  size?: "sm" | "md" | "lg";
  vertical?: boolean;
  fullWidth?: boolean;
  /** Roving-focus toolbar: single tab stop + arrow/Home/End navigation. */
  toolbar?: boolean;
  ariaLabel?: string;
  /** Segmented single-select mode; valued child buttons participate. */
  modelValue?: string | number;
}
</script>

<script setup lang="ts">
import { computed, onMounted, provide, ref } from "vue";

const props = withDefaults(defineProps<VdButtonGroupProps>(), {
  size: "md",
  vertical: false,
  fullWidth: false,
  toolbar: false,
});

const emit = defineEmits<{
  "update:modelValue": [value: string | number];
}>();

const segmented = computed(() => props.modelValue !== undefined);
const modelValue = computed(() => props.modelValue);

const select = (value: string | number): void => {
  if (props.modelValue !== value) {
    emit("update:modelValue", value);
  }
};

provide(BUTTON_GROUP_KEY, { segmented, modelValue, select });

/* Toolbar roving focus: the group owns a single tab stop that rides on the
 * slotted <button>s. tabindex values are applied imperatively because the
 * slot content (VdButton or raw buttons) is foreign DOM to this component.
 * Arrow keys follow the orientation and wrap; Home/End jump to the ends. */
const groupEl = ref<HTMLElement | null>(null);
let roveIndex = 0;

const groupButtons = (): HTMLButtonElement[] =>
  Array.from(
    groupEl.value?.querySelectorAll<HTMLButtonElement>(
      "button:not(:disabled)",
    ) ?? [],
  );

const applyRovingTabindex = (): void => {
  groupButtons().forEach((button, index) => {
    button.tabIndex = index === roveIndex ? 0 : -1;
  });
};

const focusButtonAt = (index: number): void => {
  const buttons = groupButtons();
  if (buttons.length === 0) return;
  roveIndex = ((index % buttons.length) + buttons.length) % buttons.length;
  applyRovingTabindex();
  buttons[roveIndex].focus();
};

const onKeydown = (event: KeyboardEvent): void => {
  if (!props.toolbar) return;
  const forwardKey = props.vertical ? "ArrowDown" : "ArrowRight";
  const backwardKey = props.vertical ? "ArrowUp" : "ArrowLeft";
  if (event.key === forwardKey) {
    event.preventDefault();
    focusButtonAt(roveIndex + 1);
  } else if (event.key === backwardKey) {
    event.preventDefault();
    focusButtonAt(roveIndex - 1);
  } else if (event.key === "Home") {
    event.preventDefault();
    focusButtonAt(0);
  } else if (event.key === "End") {
    event.preventDefault();
    focusButtonAt(groupButtons().length - 1);
  }
};

const onFocusin = (event: FocusEvent): void => {
  if (!props.toolbar) return;
  const index = groupButtons().indexOf(event.target as HTMLButtonElement);
  if (index !== -1) {
    roveIndex = index;
    applyRovingTabindex();
  }
};

onMounted(() => {
  if (props.toolbar) applyRovingTabindex();
});
</script>

<template>
  <div
    ref="groupEl"
    class="vd-btn-group"
    :class="[
      `vd-btn-group-${size}`,
      { 'vd-btn-group-vertical': vertical, 'vd-btn-group-full': fullWidth },
    ]"
    :role="toolbar ? 'toolbar' : 'group'"
    :aria-orientation="toolbar && vertical ? 'vertical' : undefined"
    :aria-label="ariaLabel"
    @keydown="onKeydown"
    @focusin="onFocusin"
  >
    <slot />
  </div>
</template>
