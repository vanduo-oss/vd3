<script setup lang="ts">
import { ref, watch } from "vue";
import VdIcon from "./VdIcon.vue";

export interface FlexDeckItem {
  readonly id?: string | number;
  readonly title: string;
  readonly subtitle?: string;
  readonly icon?: string;
  readonly image?: string;
  readonly accent?: string;
}

interface Props {
  items: readonly FlexDeckItem[];
  modelValue?: number | string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
});

const emit = defineEmits<{
  "update:modelValue": [value: number | string];
  select: [item: FlexDeckItem, index: number];
}>();

const deckEl = ref<HTMLElement | null>(null);
const itemEls = ref<HTMLElement[]>([]);
const activeIndex = ref<number>(0);

const itemKey = (item: FlexDeckItem, index: number): string | number =>
  item.id ?? index;

const syncFromModel = (val: number | string | undefined): void => {
  if (typeof val === "number") {
    activeIndex.value = val >= 0 && val < props.items.length ? val : 0;
    return;
  }
  const found = props.items.findIndex((item) => item.id === val);
  activeIndex.value = found >= 0 ? found : 0;
};

watch(() => props.modelValue, syncFromModel, { immediate: true });

const selectItem = (index: number, focus = false): void => {
  const item = props.items[index];
  if (!item) return;
  activeIndex.value = index;
  emit("update:modelValue", item.id ?? index);
  emit("select", item, index);
  if (focus) {
    itemEls.value[index]?.focus({ preventScroll: true });
  }
};

const onKeydown = (e: KeyboardEvent, index: number): void => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    selectItem(index, true);
    return;
  }
  if (
    e.key !== "ArrowLeft" &&
    e.key !== "ArrowRight" &&
    e.key !== "ArrowUp" &&
    e.key !== "ArrowDown" &&
    e.key !== "Home" &&
    e.key !== "End"
  ) {
    return;
  }
  const isVertical =
    typeof window !== "undefined" &&
    deckEl.value &&
    window.getComputedStyle(deckEl.value).flexDirection === "column";
  if (!isVertical && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
    return;
  }
  const last = props.items.length - 1;
  if (last < 0) return;

  e.preventDefault();
  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    selectItem(Math.max(0, index - 1), true);
  } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
    selectItem(Math.min(last, index + 1), true);
  } else if (e.key === "Home") {
    selectItem(0, true);
  } else if (e.key === "End") {
    selectItem(last, true);
  }
};

const itemStyle = (item: FlexDeckItem): Record<string, string> => {
  const style: Record<string, string> = {};
  if (item.image) {
    style["--vd-flex-deck-bg"] = `url(${item.image})`;
  }
  if (item.accent) {
    style["--vd-flex-deck-accent"] = item.accent;
  }
  return style;
};
</script>

<template>
  <div ref="deckEl" class="vd-flex-deck" data-vd-flex-deck="manual">
    <div
      v-for="(item, index) in items"
      :key="itemKey(item, index)"
      ref="itemEls"
      class="vd-flex-deck-item"
      :class="{ 'is-active': index === activeIndex }"
      :style="itemStyle(item)"
      role="button"
      tabindex="0"
      :aria-pressed="index === activeIndex ? 'true' : 'false'"
      @click="selectItem(index, true)"
      @keydown="onKeydown($event, index)"
    >
      <slot
        name="item"
        :item="item"
        :index="index"
        :active="index === activeIndex"
      >
        <div class="vd-flex-deck-scrim" aria-hidden="true" />
        <div class="vd-flex-deck-header">
          <div v-if="item.icon || $slots.icon" class="vd-flex-deck-badge">
            <slot name="icon" :item="item" :index="index">
              <VdIcon v-if="item.icon" :name="item.icon" size="sm" />
            </slot>
          </div>
          <div class="vd-flex-deck-meta">
            <div class="vd-flex-deck-title">{{ item.title }}</div>
            <div v-if="item.subtitle" class="vd-flex-deck-subtitle">
              {{ item.subtitle }}
            </div>
          </div>
        </div>
      </slot>
    </div>
  </div>
</template>
