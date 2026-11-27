<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { useFocusTrap } from "../composables/useFocusTrap";
import { lockBodyScroll, unlockBodyScroll } from "../utils/scrollLock";
import VdTransition, { type TransitionPreset } from "./VdTransition.vue";

interface Props {
  modelValue: boolean;
  placement?: "left" | "right" | "top" | "bottom";
  title?: string;
  closeOnBackdrop?: boolean;
  closeOnEsc?: boolean;
  /** Whether slide animation is enabled (default true). */
  animated?: boolean;
  /** Custom duration in ms override. */
  duration?: number;
}

const props = withDefaults(defineProps<Props>(), {
  placement: "left",
  title: "",
  closeOnBackdrop: true,
  closeOnEsc: true,
  animated: true,
});

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  close: [];
}>();

const panel = ref<HTMLElement | null>(null);
const { activate, deactivate } = useFocusTrap(panel);

const slidePreset = computed<TransitionPreset>(() => {
  switch (props.placement) {
    case "left":
      return "slide-left";
    case "top":
      return "slide-down";
    case "bottom":
      return "slide-up";
    case "right":
    default:
      return "slide-right";
  }
});

let previouslyFocused: HTMLElement | null = null;
let bodyLocked = false;
let disposed = false;

const restoreFocus = (): void => {
  previouslyFocused?.focus();
  previouslyFocused = null;
};

const acquireScrollLock = (): void => {
  if (!bodyLocked) {
    lockBodyScroll();
    bodyLocked = true;
  }
};

const releaseScrollLock = (): void => {
  if (bodyLocked) {
    unlockBodyScroll();
    bodyLocked = false;
  }
};

const close = (): void => {
  emit("update:modelValue", false);
  emit("close");
};

const onBackdrop = (): void => {
  if (props.closeOnBackdrop) close();
};

const onKeydown = (event: KeyboardEvent): void => {
  if (!props.modelValue) return;
  if (event.key === "Escape" && props.closeOnEsc) {
    event.preventDefault();
    close();
  }
};

const onAfterLeave = (): void => {
  restoreFocus();
};

onMounted(async () => {
  if (typeof window === "undefined") return;
  window.addEventListener("keydown", onKeydown);
  if (props.modelValue) {
    acquireScrollLock();
    previouslyFocused = document.activeElement as HTMLElement | null;
    await nextTick();
    if (disposed || !props.modelValue) return;
    activate();
    if (panel.value && !panel.value.contains(document.activeElement)) {
      panel.value.focus();
    }
  }
});

onBeforeUnmount(() => {
  disposed = true;
  if (typeof window !== "undefined") {
    window.removeEventListener("keydown", onKeydown);
  }
  deactivate();
  releaseScrollLock();
  restoreFocus();
});

watch(
  () => props.modelValue,
  async (open) => {
    if (open) {
      acquireScrollLock();
    } else {
      releaseScrollLock();
    }
    if (typeof window === "undefined") return;
    if (open) {
      previouslyFocused = document.activeElement as HTMLElement | null;
      await nextTick();
      if (disposed || !props.modelValue) return;
      activate();
      if (panel.value && !panel.value.contains(document.activeElement)) {
        panel.value.focus();
      }
    } else {
      deactivate();
    }
  },
);

watch(
  panel,
  (el) => {
    if (!el && !disposed && !props.modelValue) {
      restoreFocus();
    }
  },
  { flush: "sync" },
);
</script>

<template>
  <Teleport to="body">
    <VdTransition name="fade" :animated="animated" :duration="duration">
      <div
        v-if="modelValue"
        class="vd-sidenav-overlay is-visible"
        @click="onBackdrop"
      />
    </VdTransition>
    <VdTransition
      :name="slidePreset"
      :animated="animated"
      :duration="duration"
      @after-leave="onAfterLeave"
    >
      <aside
        v-if="modelValue"
        ref="panel"
        class="vd-sidenav"
        :class="[`vd-sidenav-${placement}`, 'is-open']"
        role="dialog"
        aria-modal="true"
        :aria-label="title || 'Side navigation'"
        tabindex="-1"
      >
        <header v-if="title || $slots.header" class="vd-sidenav-header">
          <h3 v-if="title" class="vd-sidenav-title">
            {{ title }}
          </h3>
          <slot name="header" />
          <button
            type="button"
            class="vd-sidenav-close"
            aria-label="Close"
            @click="close"
          >
            &times;
          </button>
        </header>
        <div class="vd-sidenav-body">
          <slot />
        </div>
        <footer v-if="$slots.footer" class="vd-sidenav-footer">
          <slot name="footer" />
        </footer>
      </aside>
    </VdTransition>
  </Teleport>
</template>
