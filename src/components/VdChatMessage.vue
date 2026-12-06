<script setup lang="ts">
import { computed, inject } from "vue";
import VdAvatar from "./VdAvatar.vue";
import VdIcon from "./VdIcon.vue";
import VdMarkdown from "./VdMarkdown.vue";
import VdChatAttachment from "./VdChatAttachment.vue";
import VdChatReasoning from "./VdChatReasoning.vue";
import VdChatTool from "./VdChatTool.vue";
import { CHAT_COMPACT_KEY } from "../chat/context";
import type { ChatFilePart, ChatMessage } from "../chat/types";

export type ChatMessageSide = "left" | "right";
export type ChatMessageVariant = "naked" | "soft" | "outline" | "solid";

export interface ChatMessageAvatar {
  src?: string;
  icon?: string;
  alt?: string;
}

export interface ChatMessageAction {
  label: string;
  icon?: string;
  onClick?: (message: ChatMessage) => void;
}

interface Props {
  message: ChatMessage;
  /** Override the bubble side (default: user right, assistant left). */
  side?: ChatMessageSide;
  /** Bubble variant (default: user soft, assistant naked). */
  variant?: ChatMessageVariant;
  avatar?: ChatMessageAvatar;
  /** Action buttons under the message; clicking emits `action`. */
  actions?: ChatMessageAction[];
  /** Compact style (no avatar/actions) — set automatically inside a compact VdChatPalette. */
  compact?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  side: undefined,
  variant: undefined,
  avatar: undefined,
  actions: () => [],
  compact: false,
});

const emit = defineEmits<{
  action: [payload: { action: ChatMessageAction; message: ChatMessage }];
}>();

const paletteCompact = inject(CHAT_COMPACT_KEY, undefined);
const compact = computed(
  () => props.compact || (paletteCompact?.value ?? false),
);

const side = computed<ChatMessageSide>(
  () => props.side ?? (props.message.role === "user" ? "right" : "left"),
);
const variant = computed<ChatMessageVariant>(
  () => props.variant ?? (props.message.role === "user" ? "soft" : "naked"),
);

const fileParts = computed(
  () => props.message.parts.filter((p) => p.type === "file") as ChatFilePart[],
);
const contentParts = computed(() =>
  props.message.parts.filter((p) => p.type !== "file"),
);

const timeLabel = computed(() => {
  if (!props.message.createdAt) return "";
  const d = new Date(props.message.createdAt);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
});
const isoTime = computed(() =>
  props.message.createdAt
    ? new Date(props.message.createdAt).toISOString()
    : "",
);

const onAction = (action: ChatMessageAction): void => {
  action.onClick?.(props.message);
  emit("action", { action, message: props.message });
};
</script>

<template>
  <article
    class="vd-chat-message"
    :class="[
      `vd-chat-message-${variant}`,
      { 'is-compact': compact, 'is-user': message.role === 'user' },
    ]"
    :data-side="side"
    :data-variant="variant"
    :data-role="message.role"
  >
    <div v-if="!compact" class="vd-chat-message-leading">
      <slot name="leading">
        <VdAvatar
          v-if="avatar?.src"
          :src="avatar.src"
          :alt="avatar.alt ?? ''"
          size="sm"
          class="vd-chat-message-avatar"
        />
        <span v-else-if="avatar?.icon" class="vd-chat-message-avatar-icon">
          <VdIcon :name="avatar.icon" size="md" />
        </span>
      </slot>
    </div>
    <div class="vd-chat-message-main">
      <header v-if="$slots.header || timeLabel" class="vd-chat-message-header">
        <slot name="header" :message="message" />
        <time
          v-if="timeLabel"
          class="vd-chat-message-time"
          :datetime="isoTime || undefined"
          >{{ timeLabel }}</time
        >
      </header>
      <div v-if="fileParts.length" class="vd-chat-message-files">
        <slot name="files" :files="fileParts">
          <VdChatAttachment
            v-for="(file, i) in fileParts"
            :key="i"
            :file="file"
            :removable="false"
          />
        </slot>
      </div>
      <div class="vd-chat-message-body">
        <slot name="content" :message="message">
          <template v-for="(part, i) in contentParts" :key="i">
            <slot name="part" :part="part" :message="message" :index="i">
              <VdChatReasoning
                v-if="part.type === 'reasoning'"
                :text="part.text"
                :state="part.state ?? 'done'"
              />
              <VdChatTool
                v-else-if="part.type === 'tool'"
                :tool="part.tool"
                :state="part.state"
                :args="part.args"
                :result="part.result"
                :error="part.error"
              />
              <a
                v-else-if="part.type === 'source'"
                class="vd-chat-message-source"
                :href="part.url"
                target="_blank"
                rel="noopener noreferrer"
              >
                <VdIcon name="external-link" size="sm" />
                <span>{{ part.title ?? part.url }}</span>
              </a>
              <VdMarkdown
                v-else-if="part.type === 'text'"
                :source="part.text"
              />
            </slot>
          </template>
        </slot>
      </div>
      <div
        v-if="!compact && (actions.length > 0 || $slots.actions)"
        class="vd-chat-message-actions"
      >
        <slot name="actions" :message="message">
          <button
            v-for="(action, i) in actions"
            :key="i"
            type="button"
            class="vd-chat-message-action"
            :aria-label="action.label"
            :title="action.label"
            @click="onAction(action)"
          >
            <VdIcon v-if="action.icon" :name="action.icon" size="sm" />
            <span v-else>{{ action.label }}</span>
          </button>
        </slot>
      </div>
    </div>
  </article>
</template>
