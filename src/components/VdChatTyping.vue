<script setup lang="ts">
interface Props {
  /** Screen-reader announcement (also the visible tooltip-less fallback). */
  label?: string;
}

withDefaults(defineProps<Props>(), {
  label: "Assistant is typing",
});
</script>

<template>
  <span class="vd-chat-typing" role="status">
    <i class="vd-chat-typing-dot" />
    <i class="vd-chat-typing-dot" />
    <i class="vd-chat-typing-dot" />
    <span class="vd-visually-hidden">{{ label }}</span>
  </span>
</template>
