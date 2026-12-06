<script lang="ts">
export type GoldenSectionVariant = "row" | "tile";
export type GoldenSectionOrientation = "landscape" | "portrait";
export type GoldenSectionAspect = "golden" | "square";
export type GoldenSurfaceName =
  | "grid"
  | "dots"
  | "noise"
  | "mesh"
  | "stripe"
  | "aurora"
  | "phi-radial"
  | "golden-wave"
  | "fib-lattice"
  | "golden-prism"
  | "phyllotaxis"
  | "spiral"
  | "vortex"
  | "caustic"
  | "none";

export interface VdGoldenSectionProps {
  variant?: GoldenSectionVariant;
  reversed?: boolean;
  orientation?: GoldenSectionOrientation;
  aspect?: GoldenSectionAspect;
  surface?: GoldenSurfaceName;
  surfaceStep?: 3 | 5 | 8;
  glassStep?: 3 | 5 | 8;
  parallax?: boolean;
  eyebrow?: string;
  title?: string;
  tag?: string;
  as?: keyof HTMLElementTagNameMap;
}
</script>

<script setup lang="ts">
import { computed, ref, useId, useSlots } from "vue";
import { useParallax } from "../composables/useParallax";

const props = withDefaults(defineProps<VdGoldenSectionProps>(), {
  variant: "row",
  reversed: false,
  orientation: "landscape",
  aspect: "golden",
  surface: "grid",
  surfaceStep: 5,
  glassStep: 8,
  parallax: true,
  eyebrow: undefined,
  title: undefined,
  tag: undefined,
  as: "section",
});

const slots = useSlots();
const rootRef = ref<HTMLElement | null>(null);
const uid = useId();
const titleId = `gs-title-${uid}`;

useParallax(rootRef);

const hasSurface = computed(() => props.surface !== "none");
const parallaxEnabled = computed(() => props.parallax && hasSurface.value);
const hasAside = computed(
  () => props.variant === "row" && Boolean(slots.aside),
);
const hasTitle = computed(() => Boolean(props.title || slots.title));
const hasHeader = computed(() =>
  Boolean(props.eyebrow || slots.eyebrow || props.tag),
);
const hasCopyContent = computed(() =>
  Boolean(
    hasHeader.value ||
    hasTitle.value ||
    slots.lead ||
    slots.default ||
    slots.actions,
  ),
);

const rootClasses = computed(() => [
  "vd-golden-section",
  props.variant === "tile" ? "vd-golden-section-tile" : "vd-golden-section-row",
  props.variant === "tile" && props.aspect === "square" ? "is-square" : null,
  props.variant === "tile" &&
  props.aspect !== "square" &&
  props.orientation === "portrait"
    ? "is-portrait"
    : null,
]);

const cardClasses = computed(() => [
  "vd-golden-section-card",
  parallaxEnabled.value
    ? "vd-parallax vd-parallax-slow vd-parallax-disable-mobile"
    : null,
]);

const backdropClasses = computed(() => [
  "vd-golden-section-backdrop",
  parallaxEnabled.value ? "vd-parallax-bg" : null,
  hasSurface.value ? "vd-surface" : null,
  hasSurface.value ? `vd-surface-${props.surfaceStep}` : null,
  hasSurface.value ? `vd-surface-${props.surface}` : null,
]);

const gridClasses = computed(() => [
  "vd-golden-section-grid",
  parallaxEnabled.value ? "vd-parallax-content" : null,
  hasAside.value && props.reversed ? "is-reversed" : null,
  !hasAside.value ? "is-single" : null,
]);

const glassClasses = computed(() => [
  "vd-golden-section-panel",
  "vd-glass",
  `vd-glass-${props.glassStep}`,
  "vd-glass-adaptive",
  "vd-glass-floating",
]);
</script>

<template>
  <component
    :is="as"
    ref="rootRef"
    :class="rootClasses"
    :aria-labelledby="as === 'section' && hasTitle ? titleId : undefined"
  >
    <div :class="cardClasses">
      <div
        v-if="hasSurface"
        :class="backdropClasses"
        :data-parallax-speed="parallaxEnabled ? '0.4' : undefined"
        aria-hidden="true"
      ></div>

      <div :class="gridClasses">
        <div
          v-if="hasAside && reversed"
          :class="['vd-golden-section-aside', ...glassClasses]"
        >
          <slot name="aside" />
        </div>

        <div
          v-if="hasCopyContent"
          :class="['vd-golden-section-copy', ...glassClasses]"
        >
          <div v-if="hasHeader" class="vd-golden-section-header">
            <span
              v-if="eyebrow || slots.eyebrow"
              class="vd-golden-section-eyebrow"
            >
              <slot name="eyebrow">{{ eyebrow }}</slot>
            </span>
            <code v-if="tag" class="vd-golden-section-tag">{{ tag }}</code>
          </div>

          <h3 v-if="hasTitle" :id="titleId" class="vd-golden-section-title">
            <slot name="title">{{ title }}</slot>
          </h3>

          <p v-if="slots.lead" class="vd-golden-section-lead">
            <slot name="lead" />
          </p>

          <div v-if="slots.default" class="vd-golden-section-body">
            <slot />
          </div>

          <div v-if="slots.actions" class="vd-golden-section-actions">
            <slot name="actions" />
          </div>
        </div>

        <div
          v-if="hasAside && !reversed"
          :class="['vd-golden-section-aside', ...glassClasses]"
        >
          <slot name="aside" />
        </div>
      </div>
    </div>
  </component>
</template>
