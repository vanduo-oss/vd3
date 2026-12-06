<script setup lang="ts">
import { nextTick, onScopeDispose, ref, watch } from "vue";
import VdIcon from "./VdIcon.vue";
import VdChatAttachment from "./VdChatAttachment.vue";
import VdChatPromptSubmit from "./VdChatPromptSubmit.vue";
import type { ChatStatus } from "../chat/types";

interface Props {
  modelValue: string;
  /** Chat status forwarded to the default submit button. */
  status?: ChatStatus;
  placeholder?: string;
  /** Accessible name of the textarea. */
  label?: string;
  disabled?: boolean;
  /** Show the attach button and accept files (v-model:files). */
  allowAttachments?: boolean;
  accept?: string;
  multiple?: boolean;
  rows?: number;
  /** Autogrow up to this many rows (default 8). */
  maxRows?: number;
  /** Enter submits, Shift+Enter inserts a newline (default true). */
  submitOnEnter?: boolean;
  /** Picked attachments (v-model:files). */
  files?: File[];
}

const props = withDefaults(defineProps<Props>(), {
  status: "ready",
  placeholder: "Type a message…",
  label: "Chat message",
  disabled: false,
  allowAttachments: false,
  accept: "",
  multiple: true,
  rows: 1,
  maxRows: 8,
  submitOnEnter: true,
  files: () => [],
});

const emit = defineEmits<{
  "update:modelValue": [value: string];
  "update:files": [files: File[]];
  submit: [payload: { text: string; files: File[] }];
  stop: [];
  reload: [];
  attach: [files: File[]];
}>();

const textarea = ref<HTMLTextAreaElement | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);

/** Object URLs for image previews of picked files (revoked on dispose). */
const previewUrls = new Map<File, string>();
onScopeDispose(() => {
  for (const url of previewUrls.values()) URL.revokeObjectURL(url);
  previewUrls.clear();
});

const previewFor = (file: File): string | undefined => {
  if (!file.type.startsWith("image/")) return undefined;
  let url = previewUrls.get(file);
  if (!url) {
    url = URL.createObjectURL(file);
    previewUrls.set(file, url);
  }
  return url;
};

const lineHeightPx = (): number => {
  const el = textarea.value;
  if (!el) return 22;
  const lh = parseFloat(getComputedStyle(el).lineHeight);
  return Number.isFinite(lh) && lh > 0 ? lh : 22;
};

const adjustHeight = async (): Promise<void> => {
  await nextTick();
  const el = textarea.value;
  if (!el) return;
  el.style.height = "auto";
  const max = lineHeightPx() * props.maxRows + 12;
  el.style.height = `${Math.min(el.scrollHeight, max)}px`;
  el.style.overflowY = el.scrollHeight > max ? "auto" : "hidden";
};

watch(() => props.modelValue, adjustHeight);

const onInput = (event: Event): void => {
  emit("update:modelValue", (event.target as HTMLTextAreaElement).value);
  void adjustHeight();
};

const onKeydown = (event: KeyboardEvent): void => {
  if (event.key === "Enter" && !event.shiftKey && props.submitOnEnter) {
    event.preventDefault();
    onSubmit();
  }
};

const onSubmit = (): void => {
  const text = props.modelValue;
  const files = props.files;
  if (!text.trim() && files.length === 0) return;
  emit("submit", { text, files });
  emit("update:modelValue", "");
  emit("update:files", []);
  void adjustHeight();
};

const onFileChange = (event: Event): void => {
  const input = event.target as HTMLInputElement;
  const picked = Array.from(input.files ?? []);
  if (picked.length === 0) return;
  const next = props.multiple
    ? [...props.files, ...picked]
    : picked.slice(0, 1);
  emit("update:files", next);
  emit("attach", picked);
  input.value = "";
};

const removeFile = (file: File): void => {
  const url = previewUrls.get(file);
  if (url) {
    URL.revokeObjectURL(url);
    previewUrls.delete(file);
  }
  emit(
    "update:files",
    props.files.filter((f) => f !== file),
  );
};

const openFilePicker = (): void => {
  fileInput.value?.click();
};
</script>

<template>
  <form class="vd-chat-prompt" @submit.prevent="onSubmit">
    <div v-if="files.length > 0 || $slots.header" class="vd-chat-prompt-header">
      <slot name="header" :files="files">
        <VdChatAttachment
          v-for="file in files"
          :key="file.name + file.size"
          :name="file.name"
          :media-type="file.type"
          :url="previewFor(file)"
          @remove="removeFile(file)"
        />
      </slot>
    </div>
    <div class="vd-chat-prompt-row">
      <textarea
        ref="textarea"
        class="vd-chat-prompt-input"
        :value="modelValue"
        :rows="rows"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-label="label"
        @input="onInput"
        @keydown="onKeydown"
      />
    </div>
    <div class="vd-chat-prompt-footer">
      <div class="vd-chat-prompt-tools">
        <slot name="tools">
          <button
            v-if="allowAttachments"
            type="button"
            class="vd-chat-prompt-attach"
            aria-label="Attach files"
            title="Attach files"
            :disabled="disabled"
            @click="openFilePicker"
          >
            <VdIcon name="paperclip" size="sm" />
          </button>
          <input
            ref="fileInput"
            type="file"
            class="vd-visually-hidden"
            :accept="accept || undefined"
            :multiple="multiple"
            tabindex="-1"
            aria-hidden="true"
            @change="onFileChange"
          />
        </slot>
      </div>
      <slot name="footer" :status="status">
        <VdChatPromptSubmit
          :status="status"
          :disabled="disabled"
          @submit="onSubmit"
          @stop="emit('stop')"
          @reload="emit('reload')"
        />
      </slot>
    </div>
  </form>
</template>
