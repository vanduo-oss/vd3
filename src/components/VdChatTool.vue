<script setup lang="ts">
import { computed, ref, watch } from "vue";
import VdIcon from "./VdIcon.vue";
import VdSpinner from "./VdSpinner.vue";
import { highlightCode } from "../highlight";
import type { ChatToolState } from "../chat/types";

interface Props {
  /** Tool name, e.g. "web_search". */
  tool: string;
  state?: ChatToolState;
  args?: Record<string, unknown>;
  result?: unknown;
  error?: string;
  /** Controlled open state. */
  open?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  state: "input-streaming",
  args: undefined,
  result: undefined,
  error: undefined,
  open: undefined,
});

const emit = defineEmits<{ "update:open": [value: boolean] }>();

const internalOpen = ref(true);
const terminal = computed(
  () => props.state === "output-available" || props.state === "output-error",
);
watch(
  terminal,
  (isTerminal) => {
    // Auto-open while running; collapse once a terminal state is reached
    // unless the caller controls `open`.
    if (props.open === undefined) internalOpen.value = !isTerminal;
  },
  { immediate: true },
);

const isOpen = () => props.open ?? internalOpen.value;

const toggle = (): void => {
  internalOpen.value = !isOpen();
  emit("update:open", internalOpen.value);
};

const CAPTIONS: Record<ChatToolState, string> = {
  "input-streaming": "Preparing arguments…",
  "input-available": "Running…",
  "output-available": "Completed",
  "output-error": "Failed",
};

const caption = computed(() => CAPTIONS[props.state]);

const bodyJson = computed(() => {
  const sections: Record<string, unknown> = {};
  if (props.args !== undefined) sections.args = props.args;
  if (props.result !== undefined) sections.result = props.result;
  if (props.error) sections.error = props.error;
  if (Object.keys(sections).length === 0) return "";
  return highlightCode(JSON.stringify(sections, null, 2), "json");
});

const regionId = `vd-chat-tool-${Math.random().toString(36).slice(2, 9)}`;
</script>

<template>
  <div
    class="vd-chat-tool"
    :class="[`is-${state}`, { 'is-open': isOpen() }]"
    :data-tool="tool"
  >
    <button
      type="button"
      class="vd-chat-tool-toggle"
      :aria-expanded="isOpen()"
      :aria-controls="regionId"
      @click="toggle"
    >
      <VdSpinner
        v-if="!terminal"
        size="sm"
        class="vd-chat-tool-icon"
        label=""
      />
      <VdIcon
        v-else-if="state === 'output-available'"
        name="check-circle"
        size="sm"
        class="vd-chat-tool-icon is-done"
      />
      <VdIcon
        v-else
        name="warning"
        size="sm"
        class="vd-chat-tool-icon is-error"
      />
      <span class="vd-chat-tool-name">{{ tool }}</span>
      <span class="vd-chat-tool-caption">{{ caption }}</span>
      <VdIcon
        name="chevron-down"
        size="sm"
        class="vd-chat-tool-chevron"
        :class="{ 'is-open': isOpen() }"
      />
    </button>
    <div v-show="isOpen()" :id="regionId" class="vd-chat-tool-body">
      <pre
        v-if="bodyJson"
        class="vd-chat-tool-json"
      ><code v-html="bodyJson" /></pre>
    </div>
  </div>
</template>
