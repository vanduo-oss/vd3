<script setup lang="ts">
interface Props {
  /** Compact density (smaller paddings) — also set by a compact VdChatPalette. */
  compact?: boolean;
}

withDefaults(defineProps<Props>(), {
  compact: false,
});
</script>

<template>
  <div class="vd-chat" :class="{ 'is-compact': compact }">
    <header v-if="$slots.header" class="vd-chat-header">
      <slot name="header" />
    </header>
    <div class="vd-chat-body">
      <slot />
    </div>
    <footer v-if="$slots.prompt" class="vd-chat-footer">
      <slot name="prompt" />
    </footer>
  </div>
</template>
