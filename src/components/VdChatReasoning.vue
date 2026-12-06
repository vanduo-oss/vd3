<script setup lang="ts">
import { ref, watch } from "vue";
import VdIcon from "./VdIcon.vue";
import VdMarkdown from "./VdMarkdown.vue";

interface Props {
  /** Reasoning / thinking text (Markdown-rendered). */
  text: string;
  /** "streaming" auto-opens the block; "done" leaves the user's choice. */
  state?: "streaming" | "done";
  /** Controlled open state. */
  open?: boolean;
  label?: string;
  /** Elapsed seconds while thinking, shown next to the label. */
  duration?: number;
}

const props = withDefaults(defineProps<Props>(), {
  state: "done",
  open: undefined,
  label: "Thinking",
  duration: undefined,
});

const emit = defineEmits<{ "update:open": [value: boolean] }>();

const internalOpen = ref(false);
// While streaming the block is forced open; once done, the last explicit
// user choice (or closed) applies.
watch(
  () => props.state,
  (state) => {
    if (state === "streaming") internalOpen.value = true;
  },
  { immediate: true },
);

const isOpen = () => props.open ?? internalOpen.value;

const toggle = (): void => {
  internalOpen.value = !isOpen();
  emit("update:open", internalOpen.value);
};

const regionId = `vd-chat-reasoning-${Math.random().toString(36).slice(2, 9)}`;
</script>

<template>
  <div
    class="vd-chat-reasoning"
    :class="{ 'is-open': isOpen(), 'is-streaming': state === 'streaming' }"
  >
    <button
      type="button"
      class="vd-chat-reasoning-toggle"
      :aria-expanded="isOpen()"
      :aria-controls="regionId"
      @click="toggle"
    >
      <VdIcon name="sparkles" size="sm" class="vd-chat-reasoning-icon" />
      <span class="vd-chat-reasoning-label">
        {{ state === "streaming" ? `${label}…` : label }}
        <template v-if="duration != null && state === 'done'">
          ({{ duration }}s)</template
        >
      </span>
      <VdIcon
        name="chevron-down"
        size="sm"
        class="vd-chat-reasoning-chevron"
        :class="{ 'is-open': isOpen() }"
      />
    </button>
    <div v-show="isOpen()" :id="regionId" class="vd-chat-reasoning-body">
      <VdMarkdown :source="text" />
    </div>
  </div>
</template>
