<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  watch,
} from "vue";
import VdIcon from "./VdIcon.vue";
import {
  buildTimeSlots,
  formatTimeSlot,
  parseTimeValue,
  snapMinutesToStep,
} from "../composables/useTimepicker";

interface Props {
  modelValue?: string;
  format?: "12h" | "24h";
  mode?: "columns" | "list";
  step?: number;
  inline?: boolean;
  clearable?: boolean;
  showFooter?: boolean;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: "",
  format: "12h",
  mode: "columns",
  step: undefined,
  inline: false,
  clearable: true,
  showFooter: true,
  label: "",
  placeholder: "",
  disabled: false,
  name: "",
  id: "",
});

const emit = defineEmits<{
  "update:modelValue": [value: string];
  select: [payload: { time: string; hours: number; minutes: number }];
}>();

type PickerMode = "columns" | "list";

interface ColumnOption {
  label: string;
  value: number;
}
interface ColumnDef {
  key: "hour" | "minute" | "period";
  label: string;
  options: ColumnOption[];
}

const pad2 = (n: number): string => String(n).padStart(2, "0");

const autoId = useId();
const inputId = computed(() => props.id || props.name || autoId);
const popupId = "tp-popup-" + inputId.value;

const rootRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const popupRef = ref<HTMLElement | null>(null);
// SSR guard: only teleport once mounted on the client.
const ready = ref(false);

const open = ref(props.inline);
const currentH = ref(0);
const currentM = ref(0);
// Roving highlight for list-mode keyboard navigation.
const highlighted = ref(-1);

const is24h = computed(() => props.format === "24h");
const mode = computed<PickerMode>(() => props.mode);
const resolvedStep = computed(() =>
  props.step && props.step > 0 ? props.step : mode.value === "columns" ? 5 : 30,
);

const times = computed(() => buildTimeSlots(is24h.value, resolvedStep.value));

const syncFromModel = (): void => {
  const parsed = parseTimeValue(props.modelValue);
  if (parsed) {
    currentH.value = parsed.hours;
    currentM.value = parsed.minutes;
  }
};

watch(() => props.modelValue, syncFromModel, { immediate: true });

const displayFor = (h: number, m: number): string =>
  formatTimeSlot(h, m, is24h.value);

const emitSelection = (h: number, m: number, closeAfter: boolean): void => {
  const display = displayFor(h, m);
  emit("update:modelValue", display);
  emit("select", { time: display, hours: h, minutes: m });
  if (closeAfter && !props.inline) closePopup();
};

/* ========== Columns mode ========== */

const columns = computed<ColumnDef[]>(() => {
  const minuteOptions: ColumnOption[] = [];
  for (let m = 0; m < 60; m += resolvedStep.value) {
    minuteOptions.push({ label: pad2(m), value: m });
  }
  if (is24h.value) {
    const hourOptions: ColumnOption[] = [];
    for (let h = 0; h < 24; h++) hourOptions.push({ label: pad2(h), value: h });
    return [
      { key: "hour", label: "Hr", options: hourOptions },
      { key: "minute", label: "Min", options: minuteOptions },
    ];
  }
  const hourOptions: ColumnOption[] = [];
  for (let h = 1; h <= 12; h++) hourOptions.push({ label: pad2(h), value: h });
  return [
    { key: "hour", label: "Hr", options: hourOptions },
    { key: "minute", label: "Min", options: minuteOptions },
    {
      key: "period",
      label: "Period",
      options: [
        { label: "AM", value: 0 },
        { label: "PM", value: 12 },
      ],
    },
  ];
});

const isCellSelected = (col: ColumnDef, opt: ColumnOption): boolean => {
  if (col.key === "minute") return opt.value === currentM.value;
  if (col.key === "period") return (currentH.value < 12 ? 0 : 12) === opt.value;
  if (is24h.value) return opt.value === currentH.value;
  const h12 = currentH.value % 12 === 0 ? 12 : currentH.value % 12;
  return opt.value === h12;
};

const onCellClick = (col: ColumnDef, opt: ColumnOption): void => {
  if (col.key === "minute") {
    currentM.value = opt.value;
  } else if (col.key === "period") {
    if (opt.value === 0 && currentH.value >= 12) currentH.value -= 12;
    else if (opt.value === 12 && currentH.value < 12) currentH.value += 12;
  } else if (is24h.value) {
    currentH.value = opt.value;
  } else {
    const periodOffset = currentH.value < 12 ? 0 : 12;
    currentH.value = (opt.value % 12) + periodOffset;
  }
  emitSelection(currentH.value, currentM.value, false);
};

/* ========== List mode ========== */

const isItemSelected = (t: { value: string; display: string }): boolean => {
  if (props.modelValue === t.value || props.modelValue === t.display)
    return true;
  const parsed = parseTimeValue(props.modelValue);
  return (
    !!parsed &&
    parsed.hours === currentH.value &&
    parsed.minutes === currentM.value &&
    t.display === displayFor(currentH.value, currentM.value)
  );
};

const selectSlot = (index: number): void => {
  const t = times.value[index];
  if (!t) return;
  currentH.value = t.hours;
  currentM.value = t.minutes;
  highlighted.value = -1;
  emitSelection(t.hours, t.minutes, true);
};

const moveHighlight = (delta: number): void => {
  const total = times.value.length;
  if (total === 0) return;
  const pos = highlighted.value;
  highlighted.value = pos < 0 ? 0 : (pos + delta + total) % total;
  const item = popupRef.value?.querySelectorAll<HTMLElement>(
    ".vd-timepicker-item",
  )[highlighted.value];
  item?.scrollIntoView({ block: "nearest" });
};

/* ========== Footer ========== */

const onNow = (): void => {
  const now = new Date();
  const snapped = snapMinutesToStep(
    now.getHours(),
    now.getMinutes(),
    resolvedStep.value,
  );
  currentH.value = snapped.hours;
  currentM.value = snapped.minutes;
  emitSelection(snapped.hours, snapped.minutes, mode.value === "list");
};

const onClear = (): void => {
  currentH.value = 0;
  currentM.value = 0;
  highlighted.value = -1;
  emit("update:modelValue", "");
};

const onFooterAction = (): void => {
  if (props.clearable) onClear();
  else if (!props.inline) closePopup();
};

const footerActionLabel = computed(() => (props.clearable ? "Clear" : "Done"));

const showInputClear = computed(
  () =>
    props.clearable && !props.inline && !props.disabled && !!props.modelValue,
);

const onClearInput = (): void => {
  currentH.value = 0;
  currentM.value = 0;
  highlighted.value = -1;
  emit("update:modelValue", "");
  inputRef.value?.focus();
};

/* ========== Open / close / positioning ========== */

const openPopup = (): void => {
  if (props.disabled) return;
  syncFromModel();
  open.value = true;
  void nextTick(() => {
    positionPopup();
    const selected = popupRef.value?.querySelector(".is-selected");
    if (selected) selected.scrollIntoView({ block: "center" });
  });
};

const closePopup = (): void => {
  if (props.inline) return;
  open.value = false;
  highlighted.value = -1;
};

// Set when we programmatically refocus the input after closing (Escape),
// so the resulting focus event does not immediately reopen the popup.
let skipFocusOpen = false;

const onInputFocus = (): void => {
  if (skipFocusOpen) {
    skipFocusOpen = false;
    return;
  }
  openPopup();
};
const onInputClick = (): void => {
  if (!open.value) openPopup();
};

const onInputKeydown = (e: KeyboardEvent): void => {
  if (!open.value) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openPopup();
    }
    return;
  }
  if (mode.value === "columns") {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      popupRef.value
        ?.querySelector<HTMLElement>(".vd-timepicker-cell")
        ?.focus();
    }
    return;
  }
  switch (e.key) {
    case "ArrowDown":
      e.preventDefault();
      moveHighlight(1);
      break;
    case "ArrowUp":
      e.preventDefault();
      moveHighlight(-1);
      break;
    case "Enter":
      e.preventDefault();
      if (highlighted.value >= 0) selectSlot(highlighted.value);
      break;
    default:
  }
};

const positionPopup = (): void => {
  if (props.inline || !open.value || !popupRef.value) return;
  const anchor = inputRef.value ?? rootRef.value;
  if (!anchor) return;
  const popup = popupRef.value;
  const gap = 4;
  const padding = 8;
  const rect = anchor.getBoundingClientRect();
  popup.style.minWidth = Math.max(rect.width, 0) + "px";
  const top = rect.bottom + gap;
  let left = rect.left;
  popup.style.top = top + "px";
  popup.style.left = left + "px";
  const popRect = popup.getBoundingClientRect();
  if (
    popRect.bottom > window.innerHeight - padding &&
    rect.top - popRect.height > padding
  ) {
    popup.style.top = rect.top - popRect.height - gap + "px";
  }
  const aligned = popup.getBoundingClientRect();
  left = rect.left;
  if (left + aligned.width > window.innerWidth - padding) {
    left = window.innerWidth - aligned.width - padding;
  }
  popup.style.left = Math.max(padding, left) + "px";
};

const reposition = (): void => positionPopup();

const onDocumentClick = (e: MouseEvent): void => {
  if (!open.value || props.inline) return;
  const target = e.target as Node | null;
  if (!target) return;
  if (rootRef.value?.contains(target)) return;
  if (popupRef.value?.contains(target)) return;
  closePopup();
};

const onDocumentKeydown = (e: KeyboardEvent): void => {
  if (e.key === "Escape" && open.value && !props.inline) {
    skipFocusOpen = true;
    closePopup();
    inputRef.value?.focus();
  }
};

onMounted(() => {
  ready.value = true;
  document.addEventListener("click", onDocumentClick, true);
  document.addEventListener("keydown", onDocumentKeydown);
  window.addEventListener("resize", reposition);
  window.addEventListener("scroll", reposition, true);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", onDocumentClick, true);
  document.removeEventListener("keydown", onDocumentKeydown);
  window.removeEventListener("resize", reposition);
  window.removeEventListener("scroll", reposition, true);
});
</script>

<template>
  <div ref="rootRef" class="vd-form-group vd-timepicker">
    <label v-if="label" :for="inputId" class="vd-form-label">{{ label }}</label>
    <div
      v-if="!inline"
      class="vd-timepicker-input-wrap"
      :class="{ 'is-clearable': showInputClear }"
    >
      <input
        :id="inputId"
        ref="inputRef"
        class="vd-input"
        type="text"
        :name="name || undefined"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        readonly
        role="combobox"
        :aria-haspopup="mode === 'list' ? 'listbox' : 'dialog'"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="popupId"
        :aria-activedescendant="
          open && mode === 'list' && highlighted >= 0
            ? popupId + '-item-' + highlighted
            : undefined
        "
        autocomplete="off"
        @focus="onInputFocus"
        @click="onInputClick"
        @keydown="onInputKeydown"
      />
      <button
        v-if="showInputClear"
        type="button"
        class="vd-timepicker-input-clear"
        aria-label="Clear time"
        @click.stop="onClearInput"
      >
        <VdIcon name="close" size="sm" />
      </button>
      <span class="vd-timepicker-trigger-icon" aria-hidden="true">
        <VdIcon name="clock" size="sm" />
      </span>
    </div>
    <Teleport v-if="ready" to="body" :disabled="inline">
      <div
        :id="popupId"
        ref="popupRef"
        class="vd-timepicker-popup"
        :class="{ 'is-open': open, 'vd-timepicker-inline': inline }"
        :hidden="!open"
        :role="mode === 'list' ? 'listbox' : 'dialog'"
        aria-label="Choose time"
      >
        <div v-if="mode === 'columns'" class="vd-timepicker-columns">
          <div
            v-for="col in columns"
            :key="col.key"
            class="vd-timepicker-col-wrap"
          >
            <div class="vd-timepicker-col-header">{{ col.label }}</div>
            <div
              class="vd-timepicker-col"
              role="listbox"
              :aria-label="col.label"
            >
              <button
                v-for="opt in col.options"
                :key="opt.value"
                type="button"
                class="vd-timepicker-cell"
                :class="{ 'is-selected': isCellSelected(col, opt) }"
                role="option"
                :aria-selected="isCellSelected(col, opt) ? 'true' : 'false'"
                @click="onCellClick(col, opt)"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>
        </div>
        <div v-else class="vd-timepicker-list" role="presentation">
          <button
            v-for="(t, i) in times"
            :key="t.value + '-' + i"
            :id="popupId + '-item-' + i"
            type="button"
            class="vd-timepicker-item"
            :class="{
              'is-selected': isItemSelected(t),
              'is-highlighted': highlighted === i,
            }"
            role="option"
            :aria-selected="isItemSelected(t) ? 'true' : 'false'"
            @click="selectSlot(i)"
          >
            {{ t.display }}
          </button>
        </div>
        <div v-if="showFooter" class="vd-timepicker-footer">
          <button type="button" class="vd-timepicker-now-btn" @click="onNow">
            Now
          </button>
          <button
            type="button"
            class="vd-timepicker-clear-btn"
            @click="onFooterAction"
          >
            {{ footerActionLabel }}
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
