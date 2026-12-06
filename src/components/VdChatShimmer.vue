<script setup lang="ts">
interface Props {
  text?: string;
}

withDefaults(defineProps<Props>(), {
  text: "Loading",
});
</script>

<template>
  <span class="vd-chat-shimmer">{{ text }}</span>
</template>
