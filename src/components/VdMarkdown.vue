<script setup lang="ts">
import { computed } from "vue";
import { renderMarkdown } from "../chat/markdown";

interface Props {
  /** Markdown source. Raw HTML is always escaped by the renderer. */
  source: string;
  /**
   * Single newline renders as <br> (chat-friendly). Default true;
   * `false` follows strict GFM (newline = space).
   */
  breaks?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  source: "",
  breaks: true,
});

// v-html is safe here: renderMarkdown escapes all source HTML first and only
// emits its own tags (see src/chat/markdown.ts).
const html = computed(() =>
  renderMarkdown(props.source, { breaks: props.breaks }),
);
</script>

<template>
  <div class="vd-markdown" v-html="html" />
</template>
