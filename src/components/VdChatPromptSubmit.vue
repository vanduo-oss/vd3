<script setup lang="ts">
import { computed } from "vue";
import VdButton from "./VdButton.vue";
import VdIcon from "./VdIcon.vue";
import type { ChatStatus } from "../chat/types";
import type { StatusVariant } from "../types";

interface Props {
  /** Chat status drives the button: ready → send, submitted/streaming → stop, error → retry. */
  status?: ChatStatus;
  disabled?: boolean;
  variant?: StatusVariant;
  size?: "sm" | "md" | "lg";
  /** Accessible label (also the tooltip). */
  label?: string;
}

const props = withDefaults(defineProps<Props>(), {
  status: "ready",
  disabled: false,
  variant: "primary",
  size: "sm",
  label: "",
});

const emit = defineEmits<{
  submit: [];
  stop: [];
  reload: [];
}>();

const state = computed(() => {
  switch (props.status) {
    case "submitted":
    case "streaming":
      return {
        icon: "stop",
        label: props.label || "Stop",
        event: "stop" as const,
      };
    case "error":
      return {
        icon: "reset",
        label: props.label || "Retry",
        event: "reload" as const,
      };
    default:
      return {
        icon: "arrow-up",
        label: props.label || "Send",
        event: "submit" as const,
      };
  }
});

const onClick = (): void => {
  if (props.status === "submitted" || props.status === "streaming")
    emit("stop");
  else if (props.status === "error") emit("reload");
  else emit("submit");
};
</script>

<template>
  <VdButton
    class="vd-chat-prompt-submit"
    :variant="variant"
    :size="size"
    icon
    circle
    type="button"
    :disabled="disabled"
    :aria-label="state.label"
    :title="state.label"
    @click="onClick"
  >
    <VdIcon :name="state.icon" size="sm" />
  </VdButton>
</template>
