<script lang="ts">
export type GoldenBentoDirection = "cw" | "ccw";

export interface VdGoldenBentoProps {
  direction?: GoldenBentoDirection;
  as?: keyof HTMLElementTagNameMap;
  label?: string;
  count?: number;
}
</script>

<script setup lang="ts">
import { Comment, Fragment, Text, computed, useSlots, type VNode } from "vue";

const props = withDefaults(defineProps<VdGoldenBentoProps>(), {
  direction: "cw",
  as: "div",
  label: undefined,
  count: undefined,
});

const slots = useSlots();

function countSlotNodes(nodes: VNode[]): number {
  let total = 0;
  for (const node of nodes) {
    if (node.type === Comment) continue;
    if (node.type === Text) {
      if (typeof node.children === "string" && node.children.trim()) {
        total += 1;
      }
      continue;
    }
    if (node.type === Fragment && Array.isArray(node.children)) {
      total += countSlotNodes(node.children as VNode[]);
      continue;
    }
    total += 1;
  }
  return total;
}

const resolvedCount = computed(() => {
  if (typeof props.count === "number" && props.count > 0) {
    return props.count;
  }
  const nodes = slots.default?.() ?? [];
  return countSlotNodes(nodes);
});
</script>

<template>
  <component
    :is="as"
    class="vd-golden-bento"
    :class="{ 'is-ccw': direction === 'ccw' }"
    :data-count="resolvedCount || undefined"
    :aria-label="label"
  >
    <slot />
  </component>
</template>
