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
  DAYS,
  MONTHS,
  addDays,
  addMonthsClamped,
  dateKey,
  formatDate,
  isDateDisabled,
  parseDateValue,
  parseYmdLocal,
  type DateRangeValue,
} from "../composables/useDatepicker";

export type { DateRangeValue };

interface Props {
  modelValue?: string | DateRangeValue;
  range?: boolean;
  inline?: boolean;
  format?: string;
  min?: string;
  max?: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  showFooter?: boolean;
  name?: string;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: "",
  range: false,
  inline: false,
  format: "YYYY-MM-DD",
  min: "",
  max: "",
  label: "",
  placeholder: "",
  disabled: false,
  clearable: true,
  showFooter: true,
  name: "",
  id: "",
});

const emit = defineEmits<{
  "update:modelValue": [value: string | DateRangeValue];
  select: [
    payload: { date?: Date; start?: Date; end?: Date; formatted: string },
  ];
}>();

type ViewMode = "days" | "months" | "years";

interface DayCell {
  day: number;
  outside: boolean;
  date: Date;
  key: string;
  disabled: boolean;
}

const autoId = useId();
const inputId = computed(() => props.id || props.name || autoId);
const popupId = "dp-popup-" + inputId.value;

const rootRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const popupRef = ref<HTMLElement | null>(null);
// SSR guard: only teleport once mounted on the client.
const ready = ref(false);

const open = ref(props.inline);
const viewMode = ref<ViewMode>("days");
const today = new Date();
const viewYear = ref(today.getFullYear());
const viewMonth = ref(today.getMonth());
const focusedDate = ref<Date | null>(null);
const hoverDate = ref<Date | null>(null);
// In-progress range picks (modelValue only carries a complete range).
const pickStart = ref<Date | null>(null);
const pickEnd = ref<Date | null>(null);

const minDate = computed(() => parseYmdLocal(props.min || null));
const maxDate = computed(() => parseYmdLocal(props.max || null));

const isRangeModel = computed(
  () =>
    props.range && typeof props.modelValue !== "string" && !!props.modelValue,
);

const selectedDate = computed<Date | null>(() => {
  if (props.range || typeof props.modelValue !== "string") return null;
  return props.modelValue
    ? parseDateValue(props.modelValue, props.format)
    : null;
});

const displayValue = computed(() => {
  if (props.range) {
    if (isRangeModel.value) {
      const mv = props.modelValue as DateRangeValue;
      return [mv.start, mv.end].filter(Boolean).join(" – ");
    }
    return "";
  }
  return typeof props.modelValue === "string" ? props.modelValue : "";
});

const showInputClear = computed(
  () =>
    props.clearable && !props.inline && !props.disabled && !!displayValue.value,
);

const startOfDay = (d: Date): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

const isSameDay = (a: Date | null, b: Date | null): boolean =>
  !!a &&
  !!b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

watch(
  () => props.modelValue,
  () => {
    if (props.range && isRangeModel.value) {
      const mv = props.modelValue as DateRangeValue;
      pickStart.value = mv.start
        ? parseDateValue(mv.start, props.format)
        : null;
      pickEnd.value = mv.end ? parseDateValue(mv.end, props.format) : null;
    } else {
      pickStart.value = null;
      pickEnd.value = null;
    }
    syncViewFromValue();
  },
  { immediate: true, deep: true },
);

function syncViewFromValue(): void {
  const base = props.range
    ? (pickStart.value ?? pickEnd.value)
    : selectedDate.value;
  if (base) {
    viewYear.value = base.getFullYear();
    viewMonth.value = base.getMonth();
  }
}

const ensureMonthInRange = (y: number, m: number): { y: number; m: number } => {
  const min = minDate.value;
  const max = maxDate.value;
  if (!min && !max) return { y, m };
  const first = new Date(y, m, 1);
  const last = new Date(y, m + 1, 0);
  if (min && last.getTime() < min.getTime()) {
    return { y: min.getFullYear(), m: min.getMonth() };
  }
  if (max && first.getTime() > max.getTime()) {
    return { y: max.getFullYear(), m: max.getMonth() };
  }
  return { y, m };
};

const firstSelectableInMonth = (y: number, m: number): Date => {
  const last = new Date(y, m + 1, 0).getDate();
  for (let day = 1; day <= last; day++) {
    const dt = new Date(y, m, day);
    if (!isDateDisabled(dt, minDate.value, maxDate.value)) return dt;
  }
  return new Date(y, m, 1);
};

/* ========== Header: title + 5 nav controls ========== */

const decadeStart = computed(() => Math.floor(viewYear.value / 10) * 10);

const titleText = computed(() =>
  viewMode.value === "days"
    ? MONTHS[viewMonth.value] + " " + viewYear.value
    : viewMode.value === "months"
      ? String(viewYear.value)
      : decadeStart.value + " - " + (decadeStart.value + 9),
);

const titleLabel = computed(() =>
  viewMode.value === "days"
    ? `${titleText.value}, Switch to month view`
    : viewMode.value === "months"
      ? `${titleText.value}, Switch to year view`
      : `${titleText.value}, Return to day view`,
);

const monthOutOfRange = (y: number, m: number): boolean => {
  const min = minDate.value;
  const max = maxDate.value;
  if (!min && !max) return false;
  if (min && new Date(y, m + 1, 0).getTime() < min.getTime()) return true;
  if (max && new Date(y, m, 1).getTime() > max.getTime()) return true;
  return false;
};

const yearRangeOutOfRange = (y0: number, y1: number): boolean => {
  const min = minDate.value;
  const max = maxDate.value;
  if (!min && !max) return false;
  if (min && new Date(y1, 11, 31).getTime() < min.getTime()) return true;
  if (max && new Date(y0, 0, 1).getTime() > max.getTime()) return true;
  return false;
};

const canStepMonth = (dir: 1 | -1): boolean => {
  let m = viewMonth.value + dir;
  let y = viewYear.value;
  if (m < 0) {
    m = 11;
    y--;
  } else if (m > 11) {
    m = 0;
    y++;
  }
  return !monthOutOfRange(y, m);
};

const canStepYear = (dir: 1 | -1, span = 1): boolean =>
  !yearRangeOutOfRange(
    viewYear.value + dir * span,
    viewYear.value + dir * span,
  );

const canStepDecade = (dir: 1 | -1): boolean => {
  const d = Math.floor((viewYear.value + dir * 10) / 10) * 10;
  return !yearRangeOutOfRange(d, d + 9);
};

const canStepCentury = (dir: 1 | -1): boolean => {
  const c = Math.floor((viewYear.value + dir * 100) / 100) * 100;
  return !yearRangeOutOfRange(c, c + 99);
};

const prevDisabled = computed(() =>
  viewMode.value === "days"
    ? !canStepMonth(-1)
    : viewMode.value === "months"
      ? !canStepYear(-1)
      : !canStepDecade(-1),
);
const nextDisabled = computed(() =>
  viewMode.value === "days"
    ? !canStepMonth(1)
    : viewMode.value === "months"
      ? !canStepYear(1)
      : !canStepDecade(1),
);
const prevYearDisabled = computed(() =>
  viewMode.value === "days"
    ? !canStepYear(-1)
    : viewMode.value === "months"
      ? !canStepYear(-1, 10)
      : !canStepCentury(-1),
);
const nextYearDisabled = computed(() =>
  viewMode.value === "days"
    ? !canStepYear(1)
    : viewMode.value === "months"
      ? !canStepYear(1, 10)
      : !canStepCentury(1),
);

const prevLabel = computed(() =>
  viewMode.value === "days"
    ? "Previous month"
    : viewMode.value === "months"
      ? "Previous year"
      : "Previous decade",
);
const nextLabel = computed(() =>
  viewMode.value === "days"
    ? "Next month"
    : viewMode.value === "months"
      ? "Next year"
      : "Next decade",
);
const prevYearLabel = computed(() =>
  viewMode.value === "days"
    ? "Previous year"
    : viewMode.value === "months"
      ? "Previous decade"
      : "Previous century",
);
const nextYearLabel = computed(() =>
  viewMode.value === "days"
    ? "Next year"
    : viewMode.value === "months"
      ? "Next decade"
      : "Next century",
);

const stepMonth = (dir: 1 | -1): void => {
  viewMonth.value += dir;
  if (viewMonth.value < 0) {
    viewMonth.value = 11;
    viewYear.value--;
  } else if (viewMonth.value > 11) {
    viewMonth.value = 0;
    viewYear.value++;
  }
  const cl = ensureMonthInRange(viewYear.value, viewMonth.value);
  viewYear.value = cl.y;
  viewMonth.value = cl.m;
};

const stepYears = (n: number): void => {
  viewYear.value += n;
  const cl = ensureMonthInRange(viewYear.value, viewMonth.value);
  viewYear.value = cl.y;
  viewMonth.value = cl.m;
};

const onPrev = (): void => {
  if (viewMode.value === "days") stepMonth(-1);
  else if (viewMode.value === "months") stepYears(-1);
  else stepYears(-10);
};
const onNext = (): void => {
  if (viewMode.value === "days") stepMonth(1);
  else if (viewMode.value === "months") stepYears(1);
  else stepYears(10);
};
const onPrevYear = (): void => {
  if (viewMode.value === "days") stepYears(-1);
  else if (viewMode.value === "months") stepYears(-10);
  else stepYears(-100);
};
const onNextYear = (): void => {
  if (viewMode.value === "days") stepYears(1);
  else if (viewMode.value === "months") stepYears(10);
  else stepYears(100);
};

const onTitleClick = (): void => {
  if (viewMode.value === "days") viewMode.value = "months";
  else if (viewMode.value === "months") viewMode.value = "years";
  else viewMode.value = "days";
};

/* ========== Day grid ========== */

const weeks = computed<DayCell[][]>(() => {
  const y = viewYear.value;
  const m = viewMonth.value;
  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const daysInPrev = new Date(y, m, 0).getDate();
  const cells: DayCell[] = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    const dayNum = daysInPrev - i;
    const pm = m === 0 ? 11 : m - 1;
    const py = m === 0 ? y - 1 : y;
    const date = new Date(py, pm, dayNum);
    cells.push({
      day: dayNum,
      outside: true,
      date,
      key: dateKey(date),
      disabled: true,
    });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d);
    cells.push({
      day: d,
      outside: false,
      date,
      key: dateKey(date),
      disabled: isDateDisabled(date, minDate.value, maxDate.value),
    });
  }
  const total = firstDay + daysInMonth;
  const remaining = total % 7 === 0 ? 0 : 7 - (total % 7);
  for (let i = 1; i <= remaining; i++) {
    const date = new Date(y, m + 1, i);
    cells.push({
      day: i,
      outside: true,
      date,
      key: dateKey(date),
      disabled: true,
    });
  }
  const rows: DayCell[][] = [];
  for (let r = 0; r < cells.length; r += 7) rows.push(cells.slice(r, r + 7));
  return rows;
});

const isInRange = (date: Date): boolean => {
  if (!props.range) return false;
  const s = pickStart.value ? startOfDay(pickStart.value).getTime() : null;
  const e = pickEnd.value ? startOfDay(pickEnd.value).getTime() : null;
  const h = hoverDate.value ? startOfDay(hoverDate.value).getTime() : null;
  const t = startOfDay(date).getTime();
  if (s !== null && e !== null) return t > s && t < e;
  if (s !== null && e === null && h !== null && h !== s) {
    return t > Math.min(s, h) && t < Math.max(s, h);
  }
  return false;
};

const dayClasses = (cell: DayCell): Record<string, boolean> => ({
  "is-outside": cell.outside,
  "is-today": isSameDay(cell.date, today),
  "is-selected": !props.range && isSameDay(cell.date, selectedDate.value),
  "is-disabled": cell.disabled,
  "is-range-start":
    props.range && !!pickStart.value && isSameDay(cell.date, pickStart.value),
  "is-range-end":
    props.range && !!pickEnd.value && isSameDay(cell.date, pickEnd.value),
  "is-in-range": isInRange(cell.date),
});

const dayTabindex = (cell: DayCell): number => {
  if (cell.outside || cell.disabled) return -1;
  return focusedDate.value && isSameDay(cell.date, focusedDate.value) ? 0 : -1;
};

/* ========== Month / year views ========== */

const monthCells = computed(() =>
  MONTHS.map((name, i) => ({
    name: name.slice(0, 3),
    index: i,
    selected:
      !!selectedDate.value &&
      selectedDate.value.getFullYear() === viewYear.value &&
      selectedDate.value.getMonth() === i,
  })),
);

const yearCells = computed(() => {
  const ds = decadeStart.value;
  const out: { year: number; dimmed: boolean; selected: boolean }[] = [];
  for (let y = ds - 1; y <= ds + 10; y++) {
    out.push({
      year: y,
      dimmed: y < ds || y > ds + 9,
      selected: !!selectedDate.value && selectedDate.value.getFullYear() === y,
    });
  }
  return out;
});

const onMonthClick = (index: number): void => {
  viewMonth.value = index;
  viewMode.value = "days";
};

const onYearClick = (year: number): void => {
  viewYear.value = year;
  viewMode.value = "months";
};

/* ========== Selection ========== */

const pickDate = (date: Date): void => {
  if (props.range) {
    if (!pickStart.value || pickEnd.value) {
      pickStart.value = startOfDay(date);
      pickEnd.value = null;
      hoverDate.value = null;
      return;
    }
    let s = startOfDay(pickStart.value);
    let e = startOfDay(date);
    if (e.getTime() < s.getTime()) {
      const tmp = s;
      s = e;
      e = tmp;
    }
    pickStart.value = s;
    pickEnd.value = e;
    hoverDate.value = null;
    const start = formatDate(s, props.format);
    const end = formatDate(e, props.format);
    const value: DateRangeValue = { start, end };
    emit("update:modelValue", value);
    emit("select", { start: s, end: e, formatted: start + " – " + end });
    if (!props.inline) closePopup();
    return;
  }
  const formatted = formatDate(date, props.format);
  emit("update:modelValue", formatted);
  emit("select", { date, formatted });
  if (!props.inline) closePopup();
};

const onDayClick = (cell: DayCell): void => {
  if (cell.outside || cell.disabled) return;
  focusedDate.value = startOfDay(cell.date);
  pickDate(cell.date);
};

const onPopupMouseover = (e: MouseEvent): void => {
  if (
    !props.range ||
    viewMode.value !== "days" ||
    !pickStart.value ||
    pickEnd.value
  )
    return;
  const btn = (e.target as HTMLElement).closest?.(
    "[data-vd-date]",
  ) as HTMLElement | null;
  if (!btn) return;
  const key = btn.getAttribute("data-vd-date");
  if (!key) return;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return;
  hoverDate.value = new Date(+m[1], +m[2] - 1, +m[3]);
};

/* ========== Footer ========== */

const onToday = (): void => {
  let target = startOfDay(new Date());
  if (isDateDisabled(target, minDate.value, maxDate.value)) {
    if (minDate.value && target.getTime() < minDate.value.getTime())
      target = startOfDay(minDate.value);
    else if (maxDate.value && target.getTime() > maxDate.value.getTime())
      target = startOfDay(maxDate.value);
    if (isDateDisabled(target, minDate.value, maxDate.value)) return;
  }
  viewYear.value = target.getFullYear();
  viewMonth.value = target.getMonth();
  focusedDate.value = target;
  pickDate(target);
};

const clearValue = (): void => {
  pickStart.value = null;
  pickEnd.value = null;
  hoverDate.value = null;
  emit("update:modelValue", props.range ? { start: "", end: "" } : "");
};

const onClear = (): void => clearValue();

const onClearInput = (): void => {
  clearValue();
  inputRef.value?.focus();
};

/* ========== Open / close / positioning ========== */

const openPopup = (): void => {
  if (props.disabled) return;
  viewMode.value = "days";
  syncViewFromValue();
  const cl = ensureMonthInRange(viewYear.value, viewMonth.value);
  viewYear.value = cl.y;
  viewMonth.value = cl.m;
  const base = props.range
    ? (pickStart.value ?? pickEnd.value)
    : selectedDate.value;
  focusedDate.value = base
    ? startOfDay(base)
    : firstSelectableInMonth(viewYear.value, viewMonth.value);
  open.value = true;
  void nextTick(() => {
    positionPopup();
    focusFocusedDay();
  });
};

const closePopup = (): void => {
  if (props.inline) return;
  open.value = false;
  viewMode.value = "days";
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
  if (e.key === "ArrowDown" && !open.value) {
    e.preventDefault();
    openPopup();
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

const focusFocusedDay = (): void => {
  if (viewMode.value !== "days" || !focusedDate.value || !popupRef.value)
    return;
  const btn = popupRef.value.querySelector<HTMLElement>(
    '[data-vd-date="' + dateKey(focusedDate.value) + '"]',
  );
  if (
    btn &&
    !btn.classList.contains("is-outside") &&
    btn.getAttribute("aria-disabled") !== "true"
  ) {
    btn.focus();
  }
};

/* ========== Keyboard grid navigation ========== */

const skipDisabled = (d: Date, dir: number): Date => {
  let x = startOfDay(d);
  const step = dir > 0 ? 1 : -1;
  for (let i = 0; i < 400; i++) {
    if (!isDateDisabled(x, minDate.value, maxDate.value)) return x;
    x = addDays(x, step);
  }
  return d;
};

const onPopupKeydown = async (e: KeyboardEvent): Promise<void> => {
  if (!open.value || viewMode.value !== "days") return;
  const grid = popupRef.value?.querySelector(".vd-datepicker-grid");
  if (!grid || !grid.contains(e.target as Node)) return;
  const key = e.key;
  const handled = [
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Home",
    "End",
    "PageUp",
    "PageDown",
    "Enter",
    " ",
    "Escape",
  ];
  if (!handled.includes(key)) return;

  if (key === "Escape") {
    e.preventDefault();
    skipFocusOpen = true;
    closePopup();
    inputRef.value?.focus();
    return;
  }

  if (!focusedDate.value) {
    focusedDate.value = firstSelectableInMonth(viewYear.value, viewMonth.value);
  }

  if (key === "Enter" || key === " ") {
    e.preventDefault();
    const fd = focusedDate.value;
    if (fd && !isDateDisabled(fd, minDate.value, maxDate.value)) {
      pickDate(startOfDay(fd));
    }
    return;
  }

  e.preventDefault();
  let next = startOfDay(focusedDate.value);
  let skipDir = 1;
  if (key === "ArrowLeft") {
    next = addDays(next, -1);
    skipDir = -1;
  } else if (key === "ArrowRight") {
    next = addDays(next, 1);
  } else if (key === "ArrowUp") {
    next = addDays(next, -7);
    skipDir = -1;
  } else if (key === "ArrowDown") {
    next = addDays(next, 7);
  } else if (key === "Home") {
    next = new Date(next.getFullYear(), next.getMonth(), next.getDate());
    next.setDate(next.getDate() - next.getDay());
    skipDir = 1;
  } else if (key === "End") {
    next = new Date(next.getFullYear(), next.getMonth(), next.getDate());
    next.setDate(next.getDate() + (6 - next.getDay()));
    skipDir = -1;
  } else if (key === "PageUp") {
    next = addMonthsClamped(next, -1);
    skipDir = -1;
  } else if (key === "PageDown") {
    next = addMonthsClamped(next, 1);
  }
  next = skipDisabled(next, skipDir);
  if (
    next.getMonth() !== viewMonth.value ||
    next.getFullYear() !== viewYear.value
  ) {
    viewYear.value = next.getFullYear();
    viewMonth.value = next.getMonth();
    const cl = ensureMonthInRange(viewYear.value, viewMonth.value);
    viewYear.value = cl.y;
    viewMonth.value = cl.m;
  }
  focusedDate.value = next;
  await nextTick();
  focusFocusedDay();
};

onMounted(() => {
  ready.value = true;
  syncViewFromValue();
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
  <div ref="rootRef" class="vd-form-group vd-datepicker">
    <label v-if="label" :for="inputId" class="vd-form-label">{{ label }}</label>
    <div
      v-if="!inline"
      class="vd-datepicker-input-wrap"
      :class="{ 'is-clearable': showInputClear }"
    >
      <input
        :id="inputId"
        ref="inputRef"
        class="vd-input"
        type="text"
        :name="name || undefined"
        :value="displayValue"
        :placeholder="placeholder"
        :disabled="disabled"
        readonly
        role="combobox"
        aria-haspopup="dialog"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="popupId"
        autocomplete="off"
        @focus="onInputFocus"
        @click="onInputClick"
        @keydown="onInputKeydown"
      />
      <button
        v-if="showInputClear"
        type="button"
        class="vd-datepicker-input-clear"
        aria-label="Clear date"
        @click.stop="onClearInput"
      >
        <VdIcon name="close" size="sm" />
      </button>
      <span class="vd-datepicker-trigger-icon" aria-hidden="true">
        <VdIcon name="calendar" size="sm" />
      </span>
    </div>
    <Teleport v-if="ready" to="body" :disabled="inline">
      <div
        :id="popupId"
        ref="popupRef"
        class="vd-datepicker-popup"
        :class="{ 'is-open': open, 'vd-datepicker-inline': inline }"
        :hidden="!open"
        role="dialog"
        aria-label="Choose date"
        tabindex="-1"
        @keydown="onPopupKeydown"
        @mouseover="onPopupMouseover"
      >
        <div class="vd-datepicker-header">
          <div class="vd-datepicker-nav-group">
            <button
              type="button"
              class="vd-datepicker-prev-year"
              :aria-label="prevYearLabel"
              :disabled="prevYearDisabled"
              @click="onPrevYear"
            >
              <VdIcon name="chevrons-left" size="sm" />
            </button>
            <button
              type="button"
              class="vd-datepicker-prev"
              :aria-label="prevLabel"
              :disabled="prevDisabled"
              @click="onPrev"
            >
              <VdIcon name="chevron-left" size="sm" />
            </button>
          </div>
          <button
            type="button"
            class="vd-datepicker-title"
            :aria-label="titleLabel"
            @click="onTitleClick"
          >
            {{ titleText }}
          </button>
          <div class="vd-datepicker-nav-group">
            <button
              type="button"
              class="vd-datepicker-next"
              :aria-label="nextLabel"
              :disabled="nextDisabled"
              @click="onNext"
            >
              <VdIcon name="chevron-right" size="sm" />
            </button>
            <button
              type="button"
              class="vd-datepicker-next-year"
              :aria-label="nextYearLabel"
              :disabled="nextYearDisabled"
              @click="onNextYear"
            >
              <VdIcon name="chevrons-right" size="sm" />
            </button>
          </div>
        </div>

        <div
          v-if="viewMode === 'days'"
          class="vd-datepicker-grid"
          role="grid"
          aria-label="Calendar"
        >
          <div class="vd-datepicker-weekdays" role="row">
            <span
              v-for="d in DAYS"
              :key="d"
              role="columnheader"
              :aria-label="d"
              >{{ d }}</span
            >
          </div>
          <div
            v-for="(week, wi) in weeks"
            :key="wi"
            class="vd-datepicker-row"
            role="row"
          >
            <button
              v-for="cell in week"
              :key="cell.key"
              type="button"
              class="vd-datepicker-day"
              :class="dayClasses(cell)"
              role="gridcell"
              :data-vd-date="cell.outside ? undefined : cell.key"
              :tabindex="dayTabindex(cell)"
              :aria-disabled="
                cell.outside || cell.disabled ? 'true' : undefined
              "
              @click="onDayClick(cell)"
            >
              {{ cell.day }}
            </button>
          </div>
        </div>

        <div v-else-if="viewMode === 'months'" class="vd-datepicker-months">
          <button
            v-for="mc in monthCells"
            :key="mc.index"
            type="button"
            class="vd-datepicker-month-btn"
            :class="{ 'is-selected': mc.selected }"
            @click="onMonthClick(mc.index)"
          >
            {{ mc.name }}
          </button>
        </div>

        <div v-else class="vd-datepicker-years">
          <button
            v-for="yc in yearCells"
            :key="yc.year"
            type="button"
            class="vd-datepicker-year-btn"
            :class="{ 'is-selected': yc.selected }"
            :style="yc.dimmed ? { opacity: '0.4' } : undefined"
            @click="onYearClick(yc.year)"
          >
            {{ yc.year }}
          </button>
        </div>

        <div v-if="showFooter" class="vd-datepicker-footer">
          <button
            type="button"
            class="vd-datepicker-today-btn"
            @click="onToday"
          >
            Today
          </button>
          <button
            type="button"
            class="vd-datepicker-clear-btn"
            @click="onClear"
          >
            Clear
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
