<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import VdIcon from "./VdIcon.vue";

type Controls = "inline" | "overlay" | "none";
type Size = "compact" | "md" | "lg";

interface Props {
  modelValue?: number;
  total: number;
  loop?: boolean;
  fade?: boolean;
  autoplay?: boolean;
  interval?: number;
  indicators?: boolean;
  controls?: Controls;
  size?: Size;
  ariaLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
  loop: false,
  fade: false,
  autoplay: false,
  interval: 5000,
  indicators: false,
  controls: "inline",
  size: "md",
  ariaLabel: "Carousel",
});

const emit = defineEmits<{ "update:modelValue": [value: number] }>();

const index = ref(props.modelValue);
const liveMessage = ref("");
const userPaused = ref(false);

const clampIndex = (value: number): number =>
  props.total > 0 ? Math.max(0, Math.min(props.total - 1, value)) : 0;

// Keep the internal index in sync when modelValue changes externally.
watch(
  () => props.modelValue,
  (value) => {
    const clamped = clampIndex(value);
    if (clamped !== index.value) index.value = clamped;
  },
);
watch(
  () => props.total,
  () => {
    const clamped = clampIndex(index.value);
    if (clamped !== index.value) index.value = clamped;
  },
);

const go = (next: number): void => {
  if (props.total <= 0) return;
  const target = props.loop
    ? ((next % props.total) + props.total) % props.total
    : clampIndex(next);
  if (target !== index.value) {
    index.value = target;
    liveMessage.value = `Slide ${target + 1} of ${props.total}`;
    emit("update:modelValue", target);
  }
};

const prev = (): void => go(index.value - 1);
const next = (): void => go(index.value + 1);

defineExpose({ go, prev, next, index });

const slides = computed(() => Array.from({ length: props.total }, (_, i) => i));

const rootClass = computed(() => ({
  "vd-flow-fade": props.fade,
  "vd-flow-compact": props.size === "compact",
  "vd-flow-lg": props.size === "lg",
}));

// ---- Autoplay (WCAG 2.2.2: user pause toggle; disabled under reduced motion)
const reduceMotion =
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

let timer: number | null = null;
const stopTimer = (): void => {
  if (timer != null) {
    window.clearInterval(timer);
    timer = null;
  }
};
const startTimer = (): void => {
  stopTimer();
  if (!props.autoplay || userPaused.value || reduceMotion || props.total <= 1)
    return;
  timer = window.setInterval(next, props.interval);
};
const resumeTimer = (): void => {
  if (!userPaused.value) startTimer();
};
const togglePause = (): void => {
  userPaused.value = !userPaused.value;
  if (userPaused.value) stopTimer();
  else startTimer();
};

watch(() => [props.autoplay, props.interval, props.total], startTimer);
onMounted(startTimer);
onBeforeUnmount(stopTimer);

// ---- Pointer swipe (50px threshold, mirrors useFlow)
const SWIPE_THRESHOLD = 50;
let dragStartX: number | null = null;
const onPointerDown = (e: PointerEvent): void => {
  dragStartX = e.clientX;
};
const onPointerUp = (e: PointerEvent): void => {
  if (dragStartX === null) return;
  const diff = dragStartX - e.clientX;
  dragStartX = null;
  if (Math.abs(diff) > SWIPE_THRESHOLD) {
    if (diff > 0) next();
    else prev();
  }
};
</script>

<template>
  <div
    class="vd-flow"
    :class="rootClass"
    role="region"
    aria-roledescription="carousel"
    :aria-label="ariaLabel"
    tabindex="0"
    @keydown.left.prevent="prev"
    @keydown.right.prevent="next"
    @pointerdown="onPointerDown"
    @pointerup="onPointerUp"
    @mouseenter="stopTimer"
    @mouseleave="resumeTimer"
    @focusin="stopTimer"
    @focusout="resumeTimer"
  >
    <div
      class="vd-flow-track"
      :style="{ transform: `translateX(-${index * 100}%)` }"
    >
      <div
        v-for="i in slides"
        :key="i"
        class="vd-flow-slide"
        :class="{ 'is-active': fade && i === index }"
        role="group"
        aria-roledescription="slide"
        :aria-label="`Slide ${i + 1} of ${total}`"
        :aria-hidden="i !== index"
      >
        <slot :name="`slide-${i}`" :index="i" />
      </div>
    </div>

    <template v-if="controls === 'overlay' && total > 1">
      <button
        type="button"
        class="vd-flow-prev"
        aria-label="Previous slide"
        :disabled="!loop && index === 0"
        @click="prev"
      >
        <VdIcon name="chevron-left" />
      </button>
      <button
        type="button"
        class="vd-flow-next"
        aria-label="Next slide"
        :disabled="!loop && index === total - 1"
        @click="next"
      >
        <VdIcon name="chevron-right" />
      </button>
    </template>

    <div v-if="controls === 'inline' && total > 1" class="vd-flow-controls">
      <button
        type="button"
        class="vd-btn vd-btn-ghost vd-btn-icon"
        aria-label="Previous slide"
        :disabled="!loop && index === 0"
        @click="prev"
      >
        <VdIcon name="chevron-left" size="sm" />
      </button>
      <span class="vd-flow-position">{{ index + 1 }} / {{ total }}</span>
      <button
        type="button"
        class="vd-btn vd-btn-ghost vd-btn-icon"
        aria-label="Next slide"
        :disabled="!loop && index === total - 1"
        @click="next"
      >
        <VdIcon name="chevron-right" size="sm" />
      </button>
    </div>

    <div v-if="indicators && total > 1" class="vd-flow-indicators">
      <button
        v-for="i in slides"
        :key="i"
        type="button"
        class="vd-flow-indicator"
        :class="{ 'is-active': i === index }"
        :aria-label="`Go to slide ${i + 1}`"
        :aria-current="i === index ? 'true' : 'false'"
        @click="go(i)"
      ></button>
    </div>

    <button
      v-if="autoplay && total > 1"
      type="button"
      class="vd-flow-pause"
      :aria-label="userPaused ? 'Start slide rotation' : 'Pause slide rotation'"
      @click="togglePause"
    >
      <VdIcon :name="userPaused ? 'play' : 'pause'" size="sm" />
    </button>

    <div class="sr-only" aria-live="polite" aria-atomic="true">
      {{ liveMessage }}
    </div>
  </div>
</template>
