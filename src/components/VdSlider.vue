<script setup lang="ts">
import { computed, useId } from "vue";

type SliderSize = "sm" | "md" | "lg";
type SliderVariant =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "info";

interface Props {
  modelValue: number | [number, number];
  min?: number;
  max?: number;
  step?: number;
  range?: boolean;
  size?: SliderSize;
  variant?: SliderVariant;
  label?: string;
  ariaLabel?: string;
  showValue?: boolean;
  tooltip?: boolean | "always";
  ticks?: boolean | readonly number[];
  formatValue?: (value: number) => string;
  disabled?: boolean;
  name?: string;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  min: 0,
  max: 100,
  step: 1,
  range: false,
  size: "md",
  variant: "primary",
  label: "",
  ariaLabel: "",
  showValue: false,
  tooltip: false,
  ticks: false,
  disabled: false,
  name: "",
  id: "",
});

const emit = defineEmits<{
  "update:modelValue": [value: number | [number, number]];
}>();

const autoId = useId();
const fieldId = (): string => props.id || props.name || autoId;

const isRange = computed(
  () => Array.isArray(props.modelValue) || props.range,
);

const lowId = computed(() => `${fieldId()}-min`);
const highId = computed(() => `${fieldId()}-max`);
const labelFor = computed(() =>
  isRange.value ? lowId.value : fieldId(),
);

const clampToStep = (raw: number): number => {
  const step = props.step > 0 ? props.step : 1;
  const snapped = props.min + Math.round((raw - props.min) / step) * step;
  const clamped = Math.min(props.max, Math.max(props.min, snapped));
  return Number(clamped.toFixed(6));
};

const singleValue = computed(() => {
  const model = props.modelValue;
  return clampToStep(Array.isArray(model) ? model[0] : model);
});

const rangePair = computed<[number, number]>(() => {
  const model = props.modelValue;
  if (Array.isArray(model)) {
    const low = clampToStep(model[0]);
    const high = clampToStep(model[1]);
    return low <= high ? [low, high] : [high, low];
  }
  return [clampToStep(model), props.max];
});

const progressOf = (value: number): number => {
  const span = props.max - props.min;
  if (span <= 0) return 0;
  const pct = ((value - props.min) / span) * 100;
  return Math.min(100, Math.max(0, pct));
};

const progressPct = computed(() => progressOf(singleValue.value));
const startPct = computed(() => progressOf(rangePair.value[0]));
const endPct = computed(() => progressOf(rangePair.value[1]));

const inputStyle = computed(() => ({
  "--vd-slider-progress": `${progressPct.value}%`,
}));

const rangeStyle = computed(() => ({
  "--vd-slider-start": `${startPct.value}%`,
  "--vd-slider-end": `${endPct.value}%`,
}));

const lowTooltipStyle = computed(() => ({
  "--vd-slider-progress": `${startPct.value}%`,
}));

const highTooltipStyle = computed(() => ({
  "--vd-slider-progress": `${endPct.value}%`,
}));

const sizeClass = computed(() =>
  props.size === "md" ? null : `vd-slider-${props.size}`,
);
const fieldSizeClass = computed(() =>
  props.size === "md" ? null : `vd-slider-field-${props.size}`,
);
const variantClass = computed(() =>
  props.variant === "primary" ? null : `vd-slider-${props.variant}`,
);

const format = (value: number): string =>
  props.formatValue ? props.formatValue(value) : String(value);

const tickValues = computed<readonly number[]>(() => {
  if (props.ticks === false) return [];
  if (Array.isArray(props.ticks)) {
    return [...props.ticks]
      .filter((tick) => Number.isFinite(tick))
      .sort((a, b) => a - b);
  }
  const step = props.step > 0 ? props.step : 1;
  if ((props.max - props.min) / step > 20) return [];
  const values: number[] = [];
  for (let v = props.min; v <= props.max + step / 2; v += step) {
    values.push(Number(v.toFixed(6)));
  }
  return values;
});

const EPSILON = 1e-9;

const isTickActive = (tick: number): boolean => {
  if (isRange.value) {
    return (
      tick >= rangePair.value[0] - EPSILON &&
      tick <= rangePair.value[1] + EPSILON
    );
  }
  return tick <= singleValue.value + EPSILON;
};

const showTickLabels = computed(() => tickValues.value.length <= 11);

const baseAriaLabel = computed(() => props.ariaLabel || props.label || "");
const lowAriaLabel = computed(() =>
  baseAriaLabel.value ? `${baseAriaLabel.value} low` : "low",
);
const highAriaLabel = computed(() =>
  baseAriaLabel.value ? `${baseAriaLabel.value} high` : "high",
);

const onSingleInput = (event: Event): void => {
  emit(
    "update:modelValue",
    clampToStep(Number((event.target as HTMLInputElement).value)),
  );
};

const onLowInput = (event: Event): void => {
  const value = clampToStep(Number((event.target as HTMLInputElement).value));
  emit("update:modelValue", [
    Math.min(value, rangePair.value[1]),
    rangePair.value[1],
  ]);
};

const onHighInput = (event: Event): void => {
  const value = clampToStep(Number((event.target as HTMLInputElement).value));
  emit("update:modelValue", [
    rangePair.value[0],
    Math.max(value, rangePair.value[0]),
  ]);
};
</script>

<template>
  <div class="vd-slider-field" :class="fieldSizeClass">
    <label v-if="label" :for="labelFor" class="vd-form-label">{{ label }}</label>
    <div v-if="!isRange" class="vd-slider-row">
      <div class="vd-slider-control">
        <input
          :id="fieldId()"
          type="range"
          class="vd-slider"
          :class="[sizeClass, variantClass]"
          :name="name"
          :min="min"
          :max="max"
          :step="step"
          :value="singleValue"
          :disabled="disabled"
          :style="inputStyle"
          :aria-label="ariaLabel || label || undefined"
          :aria-valuemin="min"
          :aria-valuemax="max"
          :aria-valuenow="singleValue"
          @input="onSingleInput"
        />
        <span
          v-if="tooltip"
          class="vd-slider-tooltip"
          :class="{ 'is-visible': tooltip === 'always' }"
          :style="inputStyle"
        >
          {{ format(singleValue) }}
        </span>
      </div>
      <span v-if="showValue" class="vd-slider-value">
        {{ format(singleValue) }}
      </span>
    </div>
    <div v-else class="vd-slider-row">
      <div class="vd-slider-control">
        <div
          class="vd-slider-range"
          :class="[sizeClass, variantClass]"
          :style="rangeStyle"
        >
          <div class="vd-slider-range-track"></div>
          <input
            :id="lowId"
            type="range"
            class="vd-slider vd-slider-range-input"
            :class="[sizeClass, variantClass]"
            :name="name"
            :min="min"
            :max="rangePair[1]"
            :step="step"
            :value="rangePair[0]"
            :disabled="disabled"
            :aria-label="lowAriaLabel"
            :aria-valuemin="min"
            :aria-valuemax="rangePair[1]"
            :aria-valuenow="rangePair[0]"
            @input="onLowInput"
          />
          <input
            :id="highId"
            type="range"
            class="vd-slider vd-slider-range-input"
            :class="[sizeClass, variantClass]"
            :name="name"
            :min="rangePair[0]"
            :max="max"
            :step="step"
            :value="rangePair[1]"
            :disabled="disabled"
            :aria-label="highAriaLabel"
            :aria-valuemin="rangePair[0]"
            :aria-valuemax="max"
            :aria-valuenow="rangePair[1]"
            @input="onHighInput"
          />
          <span
            v-if="tooltip"
            class="vd-slider-tooltip"
            :class="{ 'is-visible': tooltip === 'always' }"
            :style="lowTooltipStyle"
          >
            {{ format(rangePair[0]) }}
          </span>
          <span
            v-if="tooltip"
            class="vd-slider-tooltip"
            :class="{ 'is-visible': tooltip === 'always' }"
            :style="highTooltipStyle"
          >
            {{ format(rangePair[1]) }}
          </span>
        </div>
      </div>
      <span v-if="showValue" class="vd-slider-value">
        {{ format(rangePair[0]) }} – {{ format(rangePair[1]) }}
      </span>
    </div>
    <div v-if="tickValues.length" class="vd-slider-ticks">
      <span
        v-for="(tick, index) in tickValues"
        :key="index"
        class="vd-slider-tick"
        :class="{ 'is-active': isTickActive(tick) }"
      >
        <span v-if="showTickLabels" class="vd-slider-tick-label">
          {{ format(tick) }}
        </span>
      </span>
    </div>
  </div>
</template>
