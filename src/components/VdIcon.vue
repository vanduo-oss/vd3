<script setup lang="ts">
import { computed } from "vue";
import { resolveIcon } from "../composables/useIconPack";

interface Props {
  name: string;
  filled?: boolean;
  bold?: boolean;
  size?: "sm" | "md" | "lg";
  /** Optional pack key override (useful for icon-pack previews). */
  pack?: string;
}

const props = withDefaults(defineProps<Props>(), {
  filled: false,
  bold: false,
  size: "md",
  pack: undefined,
});

const sizeClass = computed((): string => {
  switch (props.size) {
    case "sm":
      return "vd-text-base";
    case "lg":
      return "vd-text-2xl";
    default:
      return "vd-text-xl";
  }
});

const resolved = computed(() =>
  resolveIcon(
    props.name,
    { filled: props.filled, bold: props.bold },
    props.pack,
  ),
);
</script>

<template>
  <component
    :is="resolved.component"
    v-if="resolved.component"
    v-bind="resolved.props"
    :class="['vd-icon', sizeClass]"
    aria-hidden="true"
  />
  <!-- eslint-disable vue/no-v-html -- SVG primitives come exclusively from registered IconPackDef adapters -->
  <svg
    v-else-if="resolved.svg"
    :viewBox="resolved.svg.viewBox ?? '0 0 24 24'"
    :class="['vd-icon', 'vd-icon-svg', sizeClass]"
    :fill="resolved.svg.fill ?? 'none'"
    :stroke="
      resolved.svg.stroke ??
      (resolved.svg.fill === 'currentColor' ? 'none' : 'currentColor')
    "
    :stroke-width="resolved.svg.strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    v-html="resolved.svg.body"
  />
  <!-- eslint-enable vue/no-v-html -->
  <component
    :is="resolved.tag ?? 'i'"
    v-else
    :class="['vd-icon', resolved.class, sizeClass]"
    aria-hidden="true"
    >{{ resolved.text ?? "" }}</component
  >
</template>
