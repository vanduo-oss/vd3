<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import VdIcon from "./VdIcon.vue";
import { computeStepperDelays } from "../composables/useStepper";

export interface StepperStep {
  id?: string | number;
  label: string;
  description?: string;
  error?: boolean;
  icon?: string;
  disabled?: boolean;
}

interface Props {
  /** Zero-based active step. */
  modelValue?: number;
  steps: readonly StepperStep[];
  orientation?: "horizontal" | "vertical";
  clickable?: boolean;
  animated?: boolean;
  variant?: "primary" | "success";
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
  orientation: "horizontal",
  clickable: false,
  animated: false,
  variant: "primary",
});

const emit = defineEmits<{
  "update:modelValue": [step: number];
  change: [payload: { current: number; previous: number; total: number }];
}>();

const clampStep = (value: number): number => {
  const last = props.steps.length - 1;
  if (last < 0) return 0;
  return Math.max(0, Math.min(last, Math.trunc(value)));
};

const current = ref(clampStep(props.modelValue));
const itemStyles = ref<Record<string, string>[]>([]);
const root = ref<HTMLElement | null>(null);
const revealed = ref(false);
let revealObserver: IntersectionObserver | undefined;

/**
 * `animated` mirrors `useStepper`'s scroll reveal: items start hidden and get
 * `.is-revealed` (staggered via `--vd-stepper-reveal-delay`) once the stepper
 * enters the viewport. The flag lives in Vue's class binding — adding it
 * imperatively would be wiped by the next `:class` patch on navigation.
 */
onMounted(() => {
  if (!props.animated) return;
  const el = root.value;
  if (!el) return;
  const items = Array.from(
    el.querySelectorAll<HTMLElement>(".vd-stepper-item"),
  );
  const staggerMs = 140;
  const maxStaggerIndex = 6;
  items.forEach((item, i) => {
    item.style.setProperty(
      "--vd-stepper-reveal-delay",
      Math.min(i, maxStaggerIndex) * staggerMs + "ms",
    );
  });
  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || typeof IntersectionObserver === "undefined") {
    revealed.value = true;
    return;
  }
  revealObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        revealed.value = true;
        revealObserver?.disconnect();
      }
    },
    { root: null, rootMargin: "0px 0px -10% 0px", threshold: 0.15 },
  );
  revealObserver.observe(el);
});

onBeforeUnmount(() => {
  revealObserver?.disconnect();
  revealObserver = undefined;
});

/**
 * Directional `circle -> rail -> circle` choreography: forward jumps fill each
 * rail as its departing circle completes; backward jumps retract rails in
 * reverse. The initial paint (prev === next) keeps every delay at 0ms.
 */
const applyDelays = (prev: number, next: number): void => {
  const total = props.steps.length;
  const delays =
    prev === next
      ? {
          circle: new Array<number>(total).fill(0),
          rail: new Array<number>(total).fill(0),
        }
      : computeStepperDelays(prev, next, total);
  itemStyles.value = delays.circle.map((circleMs, i) => ({
    "--vd-stepper-circle-delay": `${circleMs}ms`,
    "--vd-stepper-rail-delay": `${delays.rail[i] ?? 0}ms`,
  }));
};

applyDelays(current.value, current.value);

watch(
  () => props.modelValue,
  (value) => {
    const next = clampStep(value);
    if (next === current.value) return;
    const prev = current.value;
    current.value = next;
    applyDelays(prev, next);
    emit("change", {
      current: next,
      previous: prev,
      total: props.steps.length,
    });
  },
);

const isEnabled = (index: number): boolean =>
  index >= 0 && index < props.steps.length && !props.steps[index]?.disabled;

/** First enabled step at/after `from` walking in `direction` (+1 / -1). */
const findEnabled = (from: number, direction: 1 | -1): number => {
  for (let i = from; i >= 0 && i < props.steps.length; i += direction) {
    if (isEnabled(i)) return i;
  }
  return -1;
};

const goTo = (index: number): void => {
  if (index < 0 || index >= props.steps.length || index === current.value)
    return;
  if (!isEnabled(index)) return;
  const prev = current.value;
  current.value = index;
  applyDelays(prev, index);
  emit("update:modelValue", index);
  emit("change", { current: index, previous: prev, total: props.steps.length });
};

const next = (): void => {
  const target = findEnabled(current.value + 1, 1);
  if (target !== -1) goTo(target);
};

const prev = (): void => {
  const target = findEnabled(current.value - 1, -1);
  if (target !== -1) goTo(target);
};

const setStep = (index: number): void => goTo(index);

const onClick = (index: number): void => {
  if (props.clickable) goTo(index);
};

const onKeydown = (e: KeyboardEvent, index: number): void => {
  if (!props.clickable) return;
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    goTo(index);
    return;
  }
  let target = -1;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
    target = findEnabled(index + 1, 1);
  } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    target = findEnabled(index - 1, -1);
  } else if (e.key === "Home") {
    target = findEnabled(0, 1);
  } else if (e.key === "End") {
    target = findEnabled(props.steps.length - 1, -1);
  }
  if (target === -1) return;
  e.preventDefault();
  goTo(target);
};

defineExpose({ next, prev, setStep });
</script>

<template>
  <div
    ref="root"
    class="vd-stepper"
    :class="{
      'vd-stepper-vertical': orientation === 'vertical',
      'vd-stepper-clickable': clickable,
      'vd-stepper-animated': animated,
      'vd-stepper-success': variant === 'success',
    }"
    role="list"
  >
    <div
      v-for="(step, i) in steps"
      :key="step.id ?? i"
      class="vd-stepper-item"
      :class="{
        'is-active': i === current,
        'is-completed': i < current,
        'is-error': step.error === true && i >= current,
        'is-revealed': animated && revealed,
      }"
      :style="itemStyles[i]"
      role="listitem"
      :aria-current="i === current ? 'step' : undefined"
      :tabindex="clickable ? 0 : undefined"
      @click="onClick(i)"
      @keydown="onKeydown($event, i)"
    >
      <div class="vd-stepper-circle">
        <VdIcon v-if="step.error && i >= current" name="warning" size="sm" />
        <VdIcon v-else-if="i < current" name="check" size="sm" />
        <VdIcon v-else-if="step.icon" :name="step.icon" size="sm" />
        <template v-else>{{ i + 1 }}</template>
      </div>
      <div class="vd-stepper-label">
        {{ step.label }}
        <span v-if="step.description" class="vd-stepper-description">
          {{ step.description }}
        </span>
      </div>
    </div>
  </div>
</template>
