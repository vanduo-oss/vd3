<script setup lang="ts">
export interface ColorRosetteOption {
  value: string;
  label: string;
  color: string;
}

const props = withDefaults(
  defineProps<{
    options: readonly ColorRosetteOption[];
    modelValue?: string;
    /** `"blade"` is the flared Fibonacci paddle. `"dot"` is the compact ring. */
    shape?: "blade" | "dot";
    /** Hub caption, for example "Primary · 24". */
    legend?: string;
    ariaLabel: string;
    /** Optional hovered value owned by the parent (Studio preview). */
    hovered?: string | null;
  }>(),
  {
    modelValue: "",
    shape: "blade",
    legend: "",
    hovered: null,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  hover: [value: string];
  leave: [];
}>();

/**
 * Golden-ratio flared paddle (`viewBox="0 0 136 42"`): slender stem, concave
 * waist (`39 / 14.9 ≈ φ²`), and a circular outer bulb.
 */
const BLADE_PATH =
  "M 9 12.2 C 20 12.2 31 13.6 42 13.6 C 60 13.6 80 12 97 9.8 C 99.2 9.5 100.1 8.36 101 7.43 A 19.5 19.5 0 1 1 101 34.57 C 100.1 33.64 99.2 32.5 97 32.2 C 80 30 60 28.4 42 28.4 C 31 28.4 20 29.8 9 29.8 C 4 29.8 1.5 26.8 1.5 21 C 1.5 15.2 4 12.2 9 12.2 Z";

const angleDeg = (index: number): number =>
  -90 + (index * 360) / Math.max(1, props.options.length);

const isLeft = (index: number): boolean =>
  Math.cos((angleDeg(index) * Math.PI) / 180) < -0.02;

const bladeStyle = (index: number, color: string): Record<string, string> => ({
  "--blade-angle": `${angleDeg(index).toFixed(2)}deg`,
  "--vd-swatch-color": color,
});

const dotStyle = (index: number, color: string): Record<string, string> => {
  const rad = (angleDeg(index) * Math.PI) / 180;
  const radiusPct = 39.5;
  return {
    left: `${(50 + Math.cos(rad) * radiusPct).toFixed(2)}%`,
    top: `${(50 + Math.sin(rad) * radiusPct).toFixed(2)}%`,
    "--vd-swatch-color": color,
  };
};

const checkedIndex = (): number => {
  const idx = props.options.findIndex((o) => o.value === props.modelValue);
  return idx >= 0 ? idx : 0;
};

const isChecked = (value: string, index: number): boolean =>
  props.modelValue === value ||
  (props.modelValue === "" && index === 0 && props.options.length > 0);

const isTabbable = (value: string, index: number): boolean => {
  if (props.options.some((o) => o.value === props.modelValue)) {
    return props.modelValue === value;
  }
  return index === 0;
};

const shown = (): ColorRosetteOption | undefined => {
  const key = props.hovered || props.modelValue;
  return (
    props.options.find((o) => o.value === key) ??
    props.options[checkedIndex()] ??
    props.options[0]
  );
};

const onKeydown = (event: KeyboardEvent): void => {
  const items = props.options;
  if (items.length === 0) return;
  const current = items.findIndex((o) => o.value === props.modelValue);
  const start = current >= 0 ? current : 0;
  let next = -1;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    next = (start + 1) % items.length;
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    next = (start - 1 + items.length) % items.length;
  } else if (event.key === "Home") {
    next = 0;
  } else if (event.key === "End") {
    next = items.length - 1;
  }
  if (next < 0) return;
  event.preventDefault();
  const chosen = items[next];
  if (!chosen) return;
  emit("update:modelValue", chosen.value);
  const group = event.currentTarget as HTMLElement | null;
  group?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
};

const onLeave = (event: MouseEvent): void => {
  const next = event.relatedTarget;
  const current = event.currentTarget as HTMLElement | null;
  if (next instanceof Node && current?.contains(next)) return;
  emit("leave");
};
</script>

<template>
  <div
    class="vd-color-rosette"
    :class="{ 'is-dot': shape === 'dot', 'is-blade': shape !== 'dot' }"
    role="radiogroup"
    :aria-label="ariaLabel"
    @mouseleave="onLeave"
    @keydown="onKeydown"
  >
    <span
      class="vd-color-rosette-guide"
      :class="{ 'is-dot': shape === 'dot' }"
      aria-hidden="true"
    ></span>

    <button
      v-for="(option, index) in options"
      :key="option.value"
      type="button"
      role="radio"
      class="vd-color-rosette-item"
      :class="{
        'is-active': isChecked(option.value, index),
        'is-hovered': hovered === option.value,
        'is-left': shape !== 'dot' && isLeft(index),
      }"
      :data-value="option.value"
      :data-color="option.value"
      :style="
        shape === 'dot'
          ? dotStyle(index, option.color)
          : bladeStyle(index, option.color)
      "
      :aria-checked="isChecked(option.value, index)"
      :aria-label="option.label"
      :tabindex="isTabbable(option.value, index) ? 0 : -1"
      @mouseenter="emit('hover', option.value)"
      @click="emit('update:modelValue', option.value)"
    >
      <svg
        v-if="shape !== 'dot'"
        class="vd-color-rosette-shape"
        viewBox="0 0 136 42"
        aria-hidden="true"
      >
        <path
          class="vd-color-rosette-path"
          vector-effect="non-scaling-stroke"
          :d="BLADE_PATH"
        />
      </svg>
      <span v-if="shape !== 'dot'" class="vd-color-rosette-label">{{
        option.label
      }}</span>
      <span class="vd-color-rosette-swatch"></span>
    </button>

    <div class="vd-color-rosette-hub" aria-hidden="true">
      <span
        v-if="shown()"
        class="vd-color-rosette-orb"
        :data-value="shown()?.value"
      >
        <span
          class="vd-color-rosette-swatch"
          :style="{ '--vd-swatch-color': shown()?.color ?? 'transparent' }"
        ></span>
      </span>
      <span class="vd-color-rosette-name">{{ shown()?.label }}</span>
      <span v-if="legend" class="vd-color-rosette-legend">{{ legend }}</span>
    </div>
  </div>
</template>
