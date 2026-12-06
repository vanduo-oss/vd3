<script setup lang="ts">
import { computed, onMounted, provide, ref, watch } from "vue";
import VdIcon from "./VdIcon.vue";
import VdModal, { type ModalSize } from "./VdModal.vue";
import VdOffcanvas from "./VdOffcanvas.vue";
import { useChatWindow } from "../composables/useChatWindow";
import { CHAT_COMPACT_KEY } from "../chat/context";
import {
  CHAT_WINDOW_RESIZE_DIRS,
  CHAT_WINDOW_VIEWPORT_MARGIN,
  DEFAULT_CHAT_WINDOW_POS,
  DEFAULT_CHAT_WINDOW_SIZE,
  clampChatWindowPoint,
  clampChatWindowSize,
  type ChatWindowBox,
  type ChatWindowPoint,
  type ChatWindowResizeDir,
  type ChatWindowSize,
} from "../chat/window";

export type ChatPaletteVariant = "modal" | "drawer" | "floating";

interface Props {
  /** Controlled visibility (v-model:open). */
  open: boolean;
  /** Surface: modal (default), drawer, or a draggable/resizable floating window. */
  variant?: ChatPaletteVariant;
  title?: string;
  /** Modal size (variant="modal"). */
  size?: ModalSize;
  /** Drawer placement (variant="drawer"). */
  side?: "left" | "right";
  /** Floating window position (v-model:pos). */
  pos?: ChatWindowPoint;
  /** Floating window size (v-model:windowSize). */
  windowSize?: ChatWindowSize;
  /** Persist floating geometry under the `vanduo-chat-<persist>` localStorage key. */
  persist?: string;
  /** Compact messages inside the palette. */
  compact?: boolean;
  /** Disable dragging (floating). */
  draggable?: boolean;
  /** Disable resizing (floating). */
  resizable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  variant: "modal",
  title: "Chat",
  size: "lg",
  side: "right",
  pos: undefined,
  windowSize: undefined,
  persist: "",
  compact: false,
  draggable: true,
  resizable: true,
});

// Teleport is not a DOM node — fallthrough attrs must be bound on the dialog root.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  "update:open": [value: boolean];
  close: [];
  "update:pos": [pos: ChatWindowPoint];
  "update:windowSize": [size: ChatWindowSize];
}>();

provide(
  CHAT_COMPACT_KEY,
  computed(() => props.compact),
);

// ── Floating window geometry (controlled via v-model:pos / v-model:windowSize)
const posRef = ref<ChatWindowPoint>(
  props.pos ?? { ...DEFAULT_CHAT_WINDOW_POS },
);
const sizeRef = ref<ChatWindowSize>(
  props.windowSize ?? { ...DEFAULT_CHAT_WINDOW_SIZE },
);

watch(
  () => props.pos,
  (next) => {
    if (next) posRef.value = { ...next };
  },
);
watch(
  () => props.windowSize,
  (next) => {
    if (next) sizeRef.value = { ...next };
  },
);

const storageKey = computed(() =>
  props.persist ? `vanduo-chat-${props.persist}` : "",
);

let persistTimer: ReturnType<typeof setTimeout> | undefined;
const persistGeometry = (): void => {
  if (!storageKey.value || typeof localStorage === "undefined") return;
  clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    try {
      localStorage.setItem(
        storageKey.value,
        JSON.stringify({ pos: posRef.value, size: sizeRef.value }),
      );
    } catch {
      // storage unavailable (private mode) — geometry stays session-local
    }
  }, 250);
};

const clampFloatingToViewport = (): void => {
  if (typeof window === "undefined") return;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const clampedSize = clampChatWindowSize(
    sizeRef.value.width,
    sizeRef.value.height,
    vw,
    vh,
    CHAT_WINDOW_VIEWPORT_MARGIN,
    CHAT_WINDOW_VIEWPORT_MARGIN,
  );
  sizeRef.value = clampedSize;
  posRef.value = clampChatWindowPoint(
    posRef.value.x,
    posRef.value.y,
    vw - clampedSize.width,
    vh - clampedSize.height,
  );
};

onMounted(() => {
  if (storageKey.value && typeof localStorage !== "undefined") {
    try {
      const raw = localStorage.getItem(storageKey.value);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<{
          pos: ChatWindowPoint;
          size: ChatWindowSize;
        }>;
        if (
          saved.pos &&
          Number.isFinite(saved.pos.x) &&
          Number.isFinite(saved.pos.y)
        ) {
          posRef.value = { x: saved.pos.x, y: saved.pos.y };
        }
        if (
          saved.size &&
          Number.isFinite(saved.size.width) &&
          Number.isFinite(saved.size.height)
        ) {
          sizeRef.value = {
            width: saved.size.width,
            height: saved.size.height,
          };
        }
      }
    } catch {
      // corrupted entry — fall back to defaults
    }
  }
  if (props.variant === "floating") {
    clampFloatingToViewport();
  }
});

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen && props.variant === "floating") {
      clampFloatingToViewport();
    }
  },
);

const getBox = (): ChatWindowBox => ({
  x: posRef.value.x,
  y: posRef.value.y,
  width: sizeRef.value.width,
  height: sizeRef.value.height,
});

const { startDrag, startResize, handleKeydown } = useChatWindow({
  getBox,
  onPos: (pos) => {
    posRef.value = pos;
    emit("update:pos", { ...pos });
    persistGeometry();
  },
  onSize: (size) => {
    sizeRef.value = size;
    emit("update:windowSize", { ...size });
    persistGeometry();
  },
});

const onHeaderPointerDown = (event: PointerEvent): void => {
  if (!props.draggable) return;
  // Interactive children (buttons, inputs, links) must not start a drag.
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest("button, a, input, select, textarea, label")) return;
  startDrag(event);
};

const floatingStyle = computed(() => ({
  left: `${posRef.value.x}px`,
  top: `${posRef.value.y}px`,
  width: `${sizeRef.value.width}px`,
  height: `${sizeRef.value.height}px`,
}));

/** Edge handles (the se corner is the focusable keyboard handle). */
const resizeEdges = CHAT_WINDOW_RESIZE_DIRS.filter((d) => d !== "se");

const close = (): void => {
  emit("update:open", false);
  emit("close");
};
</script>

<template>
  <VdModal
    v-if="variant === 'modal'"
    v-bind="$attrs"
    :open="open"
    :title="title"
    :size="size"
    @update:open="emit('update:open', $event)"
    @close="close"
  >
    <div
      class="vd-chat-palette vd-chat-palette-modal"
      :class="{ 'is-compact': compact }"
    >
      <slot />
    </div>
  </VdModal>

  <VdOffcanvas
    v-else-if="variant === 'drawer'"
    v-bind="$attrs"
    :model-value="open"
    :placement="side"
    :title="title"
    @update:model-value="emit('update:open', $event)"
    @close="close"
  >
    <div
      class="vd-chat-palette vd-chat-palette-drawer"
      :class="{ 'is-compact': compact }"
    >
      <slot />
    </div>
  </VdOffcanvas>

  <Teleport v-else-if="open" to="body">
    <div
      v-bind="$attrs"
      class="vd-chat-palette vd-chat-palette-floating"
      :class="{
        'is-compact': compact,
        'is-draggable': draggable,
        'is-resizable': resizable,
      }"
      :style="floatingStyle"
      role="dialog"
      :aria-label="title"
    >
      <header class="vd-chat-palette-header" @pointerdown="onHeaderPointerDown">
        <slot name="header">
          <span class="vd-chat-palette-title">
            <VdIcon name="robot" size="sm" />
            {{ title }}
          </span>
          <button
            type="button"
            class="vd-chat-palette-close"
            aria-label="Close chat"
            @click="close"
          >
            <VdIcon name="close" size="sm" />
          </button>
        </slot>
      </header>
      <div class="vd-chat-palette-body">
        <slot />
      </div>
      <template v-if="resizable">
        <div
          v-for="dir in resizeEdges"
          :key="dir"
          class="vd-chat-palette-resize-edge"
          :data-resize-dir="dir"
          aria-hidden="true"
          @pointerdown="startResize(dir as ChatWindowResizeDir, $event)"
        />
        <button
          type="button"
          class="vd-chat-palette-resize-handle"
          data-resize-dir="se"
          aria-label="Resize chat"
          @pointerdown="startResize('se', $event)"
          @keydown="handleKeydown"
        />
      </template>
    </div>
  </Teleport>
</template>
