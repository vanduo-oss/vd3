<script setup lang="ts">
import {
  computed,
  inject,
  nextTick,
  onMounted,
  onScopeDispose,
  ref,
  watch,
} from "vue";
import VdChatMessage, {
  type ChatMessageAction,
  type ChatMessageAvatar,
  type ChatMessageSide,
  type ChatMessageVariant,
} from "./VdChatMessage.vue";
import VdChatTyping from "./VdChatTyping.vue";
import VdIcon from "./VdIcon.vue";
import { CHAT_COMPACT_KEY } from "../chat/context";
import type { ChatMessage, ChatStatus } from "../chat/types";
import { useReducedMotion } from "../composables/useMotion";

/** Per-role overrides applied to each rendered VdChatMessage. */
export interface ChatRoleMessageProps {
  side?: ChatMessageSide;
  variant?: ChatMessageVariant;
  avatar?: ChatMessageAvatar;
  actions?: ChatMessageAction[];
  compact?: boolean;
}

interface Props {
  messages: ChatMessage[];
  /** Drives the typing indicator (shown while "submitted"). */
  status?: ChatStatus;
  /** Overrides for user messages. */
  user?: ChatRoleMessageProps;
  /** Overrides for assistant messages. */
  assistant?: ChatRoleMessageProps;
  /** Follow new content automatically while near the bottom (default true). */
  autoScroll?: boolean;
  /** Pixels from the bottom that still count as "at the bottom" (default 80). */
  scrollThreshold?: number;
  /** Show the scroll-to-bottom button when scrolled up (default true). */
  scrollButton?: boolean;
  scrollButtonLabel?: string;
  /** Accessible name of the log region. */
  label?: string;
  /** Optional override deciding whether to auto-scroll for the element. */
  shouldAutoScroll?: (el: HTMLElement) => boolean;
}

const props = withDefaults(defineProps<Props>(), {
  status: "ready",
  user: undefined,
  assistant: undefined,
  autoScroll: true,
  scrollThreshold: 80,
  scrollButton: true,
  scrollButtonLabel: "Scroll to latest message",
  label: "Chat messages",
  shouldAutoScroll: undefined,
});

const paletteCompact = inject(CHAT_COMPACT_KEY, undefined);

const scroller = ref<HTMLElement | null>(null);
const atBottom = ref(true);
const { reduced } = useReducedMotion();

/** Deep-ish signature so streaming text growth also triggers a follow check. */
const signature = computed(() => {
  const last = props.messages[props.messages.length - 1];
  const lastText =
    last &&
    last.parts.length > 0 &&
    last.parts[last.parts.length - 1].type === "text"
      ? (last.parts[last.parts.length - 1] as { text: string }).text.length
      : 0;
  return `${props.messages.length}:${last?.parts.length ?? 0}:${lastText}:${props.status}`;
});

const isNearBottom = (): boolean => {
  const el = scroller.value;
  if (!el) return true;
  return (
    el.scrollHeight - el.scrollTop - el.clientHeight <= props.scrollThreshold
  );
};

const scrollToBottom = (smooth: boolean): void => {
  const el = scroller.value;
  if (!el) return;
  if (typeof el.scrollTo === "function") {
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth && !reduced.value ? "smooth" : "auto",
    });
  } else {
    el.scrollTop = el.scrollHeight;
  }
  atBottom.value = true;
};

const maybeAutoScroll = async (): Promise<void> => {
  await nextTick();
  const el = scroller.value;
  if (!el) return;
  if (!props.autoScroll) return;
  if (props.shouldAutoScroll ? props.shouldAutoScroll(el) : isNearBottom()) {
    scrollToBottom(false);
  }
};

const onScroll = (): void => {
  atBottom.value = isNearBottom();
};

watch(signature, () => {
  void maybeAutoScroll();
});

onMounted(() => {
  const el = scroller.value;
  if (el) {
    el.addEventListener("scroll", onScroll, { passive: true });
    scrollToBottom(false);
  }
});

onScopeDispose(() => {
  scroller.value?.removeEventListener("scroll", onScroll);
});

const showScrollButton = computed(
  () => props.scrollButton && !atBottom.value && props.messages.length > 0,
);

const showIndicator = computed(
  () =>
    props.status === "submitted" ||
    (props.status === "streaming" &&
      (props.messages.length === 0 ||
        (props.messages[props.messages.length - 1].parts.length === 0 &&
          props.messages[props.messages.length - 1].role === "assistant"))),
);

const roleProps = (message: ChatMessage): ChatRoleMessageProps =>
  (message.role === "user" ? props.user : props.assistant) ?? {};

const compact = computed(() => paletteCompact?.value ?? false);
</script>

<template>
  <section
    class="vd-chat-messages"
    :class="{ 'is-compact': compact }"
    role="log"
    aria-live="polite"
    :aria-label="label"
  >
    <div ref="scroller" class="vd-chat-messages-scroll">
      <div class="vd-chat-messages-list">
        <slot v-if="messages.length === 0" name="empty" />
        <template v-else>
          <slot
            v-for="(message, i) in messages"
            :key="message.id"
            name="message"
            :message="message"
            :index="i"
          >
            <VdChatMessage
              :message="message"
              v-bind="roleProps(message)"
              :compact="roleProps(message).compact ?? compact"
            >
              <template v-if="$slots.part" #part="partProps">
                <slot name="part" v-bind="partProps" />
              </template>
              <template v-if="$slots.leading" #leading="leadingProps">
                <slot name="leading" v-bind="leadingProps" />
              </template>
              <template v-if="$slots.header" #header="headerProps">
                <slot name="header" v-bind="headerProps" />
              </template>
              <template v-if="$slots.content" #content="contentProps">
                <slot name="content" v-bind="contentProps" />
              </template>
              <template v-if="$slots.actions" #actions="actionsProps">
                <slot name="actions" v-bind="actionsProps" />
              </template>
            </VdChatMessage>
          </slot>
        </template>
        <div v-if="showIndicator" class="vd-chat-messages-indicator">
          <slot name="indicator">
            <VdChatTyping />
          </slot>
        </div>
      </div>
    </div>
    <button
      v-if="showScrollButton"
      type="button"
      class="vd-chat-messages-scroll-btn"
      :aria-label="scrollButtonLabel"
      :title="scrollButtonLabel"
      @click="scrollToBottom(true)"
    >
      <VdIcon name="chevron-down" size="sm" />
    </button>
  </section>
</template>
