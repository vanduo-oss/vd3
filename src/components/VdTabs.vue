<script setup lang="ts">
import { computed, useId, useSlots, type ComponentPublicInstance } from "vue";
import VdTransition from "./VdTransition.vue";

interface Tab {
  id: string;
  label: string;
}

interface Props {
  tabs: Tab[];
  modelValue: string;
  /**
   * Stack named `#panel-<id>` panes in a single CSS Grid cell (`.vd-tabs-stable`)
   * so tab height stays pinned to the tallest pane immediately on render.
   */
  stable?: boolean;
  /** Whether panel switch animation is enabled (default true). */
  animated?: boolean;
  /** Custom duration in ms override. */
  duration?: number;
}

const props = withDefaults(defineProps<Props>(), {
  stable: false,
  animated: true,
});

const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const slots = useSlots();

// Stable, collision-free id base for the tab/panel ARIA wiring.
const groupId = useId();
const tabButtonId = (id: string): string => `${groupId}-tab-${id}`;
const panelId = `${groupId}-panel`;
const panelIdFor = (id: string): string => `${groupId}-panel-${id}`;
const hasNamedPanels = computed(() =>
  props.tabs.some((tab) => Boolean(slots[`panel-${tab.id}`])),
);

// Live references to the tab buttons so arrow-key navigation can move DOM
// focus alongside the roving tabindex.
const tabButtons: Array<HTMLButtonElement | undefined> = [];
const setBtn = (
  el: Element | ComponentPublicInstance | null,
  index: number,
): void => {
  if (el instanceof HTMLElement) {
    tabButtons[index] = el as HTMLButtonElement;
  } else {
    tabButtons[index] = undefined;
  }
};

const select = (id: string): void => {
  if (id !== props.modelValue) emit("update:modelValue", id);
};

const onKeydown = (event: KeyboardEvent, index: number): void => {
  const count = props.tabs.length;
  if (count === 0) return;
  let next: number;
  switch (event.key) {
    case "ArrowRight":
      next = (index + 1) % count;
      break;
    case "ArrowLeft":
      next = (index - 1 + count) % count;
      break;
    case "Home":
      next = 0;
      break;
    case "End":
      next = count - 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  const tab = props.tabs[next];
  if (!tab) return;
  select(tab.id);
  tabButtons[next]?.focus();
};
</script>

<template>
  <div class="vd-tabs" :class="{ 'vd-tabs-stable': stable }">
    <div class="vd-tab-list" role="tablist">
      <button
        v-for="(tab, index) in tabs"
        :id="tabButtonId(tab.id)"
        :key="tab.id"
        :ref="(el) => setBtn(el, index)"
        type="button"
        role="tab"
        :aria-selected="tab.id === modelValue"
        :aria-controls="hasNamedPanels ? panelIdFor(tab.id) : panelId"
        :tabindex="tab.id === modelValue ? 0 : -1"
        :class="['vd-tab', tab.id === modelValue ? 'is-active' : null]"
        @click="select(tab.id)"
        @keydown="onKeydown($event, index)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div v-if="hasNamedPanels" class="vd-tab-content">
      <div
        v-for="tab in tabs"
        :id="panelIdFor(tab.id)"
        :key="tab.id"
        role="tabpanel"
        :aria-labelledby="tabButtonId(tab.id)"
        :class="['vd-tab-pane', tab.id === modelValue ? 'is-active' : null]"
        :inert="tab.id !== modelValue ? true : undefined"
      >
        <slot :name="`panel-${tab.id}`" />
      </div>
    </div>
    <div
      v-else
      :id="panelId"
      class="vd-tab-panels"
      role="tabpanel"
      :aria-labelledby="tabButtonId(modelValue)"
    >
      <VdTransition
        name="fade"
        mode="out-in"
        :animated="animated"
        :duration="duration"
      >
        <div :key="modelValue" class="vd-tab-panel-content">
          <slot />
        </div>
      </VdTransition>
    </div>
  </div>
</template>
