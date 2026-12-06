<script setup lang="ts">
import { computed } from "vue";
import VdIcon from "./VdIcon.vue";
import type { ChatFilePart } from "../chat/types";

interface Props {
  /** Structured file part (preferred). */
  file?: ChatFilePart;
  /** Flat props (alternative to `file`). */
  name?: string;
  mediaType?: string;
  url?: string;
  /** Upload progress 0..1; omitted/1 means complete. */
  progress?: number;
  removable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  file: undefined,
  name: "",
  mediaType: "",
  url: "",
  progress: undefined,
  removable: true,
});

const emit = defineEmits<{ remove: [] }>();

const resolved = computed(() => ({
  name: props.file?.name ?? props.name,
  mediaType: props.file?.mediaType ?? props.mediaType,
  url: props.file?.url ?? props.url,
  progress: props.file?.progress ?? props.progress,
}));

const isImage = computed(
  () =>
    resolved.value.mediaType.startsWith("image/") ||
    /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(resolved.value.name),
);

const uploading = computed(
  () =>
    resolved.value.progress != null &&
    resolved.value.progress >= 0 &&
    resolved.value.progress < 1,
);

const percent = computed(() =>
  Math.round(Math.min(1, Math.max(0, resolved.value.progress ?? 1)) * 100),
);
</script>

<template>
  <span class="vd-chat-attachment" :class="{ 'is-uploading': uploading }">
    <img
      v-if="isImage && resolved.url"
      class="vd-chat-attachment-thumb"
      :src="resolved.url"
      :alt="resolved.name"
    />
    <VdIcon
      v-else
      :name="isImage ? 'image' : 'file-text'"
      size="sm"
      class="vd-chat-attachment-icon"
    />
    <span class="vd-chat-attachment-name" :title="resolved.name">{{
      resolved.name
    }}</span>
    <span
      v-if="uploading"
      class="vd-chat-attachment-progress"
      role="progressbar"
      :aria-valuenow="percent"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-label="`Uploading ${resolved.name}`"
    >
      <span
        class="vd-chat-attachment-progress-bar"
        :style="{ width: `${percent}%` }"
      />
    </span>
    <button
      v-if="removable"
      type="button"
      class="vd-chat-attachment-remove"
      aria-label="Remove attachment"
      @click="emit('remove')"
    >
      <VdIcon name="close" size="sm" />
    </button>
  </span>
</template>
