import { onMounted, onUnmounted, type Ref } from "vue";
import { resolveIcon } from "./useIconPack";

/**
 * Ports framework/js/components/datepicker.js — scans `root` for
 * `[data-vd-datepicker]` inputs (and `[data-vd-datepicker-inline]` containers)
 * and attaches a calendar popup (appended to `document.body`,
 * position:fixed, anchored under the input — or rendered inline when
 * `data-vd-datepicker-inline` is present). Supports custom `YYYY/MM/DD`
 * format tokens, min/max constraints, day → month → year (decade) view
 * switching via a 5-control header (`« ‹ title › »`), date ranges
 * (`data-vd-datepicker-range`), an opt-in Today/Clear footer
 * (`data-vd-datepicker-footer="true"`), and full keyboard grid navigation.
 * Fires `datepicker:select` with `{ date, formatted }` (single) or
 * `{ start, end, formatted }` (range).
 *
 * The page renders the `.vd-suggest-wrapper` around the input so no Vue-managed
 * node is relocated (the Vanilla JS created the wrapper itself); the calendar
 * trigger icon lives in a `.vd-datepicker-input-wrap` inside that wrapper.
 */

/** `update:modelValue` payload shape for range pickers. */
export interface DateRangeValue {
  start: string;
  end: string;
}

export const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Render an icon-pack entry as a DOM node for the imperative popup. SVG icons
 * get `class="vd-icon vd-icon-svg"`; element icons get `class="vd-icon"`.
 */
function createIcon(name: string): HTMLElement {
  const res = resolveIcon(name);
  if (res.svg) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", res.svg.viewBox ?? "0 0 24 24");
    svg.setAttribute("class", "vd-icon vd-icon-svg");
    svg.setAttribute("fill", res.svg.fill ?? "none");
    svg.setAttribute(
      "stroke",
      res.svg.stroke ??
        (res.svg.fill === "currentColor" ? "none" : "currentColor"),
    );
    if (res.svg.strokeWidth !== undefined) {
      svg.setAttribute("stroke-width", String(res.svg.strokeWidth));
    }
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const parsed = new DOMParser().parseFromString(
      '<svg xmlns="' + SVG_NS + '">' + res.svg.body + "</svg>",
      "image/svg+xml",
    );
    while (parsed.documentElement.firstChild) {
      svg.appendChild(parsed.documentElement.firstChild);
    }
    return svg as unknown as HTMLElement;
  }
  const el = document.createElement(res.tag ?? "i");
  const extra = Array.isArray(res.class)
    ? res.class.join(" ")
    : (res.class ?? "");
  el.setAttribute("class", "vd-icon" + (extra ? " " + extra : ""));
  el.setAttribute("aria-hidden", "true");
  if (res.text) el.textContent = res.text;
  return el;
}

const escapeRegexChar = (c: string): string =>
  c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function buildParseFormat(format: string): { regex: RegExp; order: string[] } {
  let regex = "^";
  const order: string[] = [];
  let i = 0;
  while (i < format.length) {
    const slice = format.slice(i);
    if (slice.toLowerCase().startsWith("yyyy")) {
      regex += "(\\d{4})";
      order.push("y");
      i += 4;
    } else if (slice.toLowerCase().startsWith("mm")) {
      regex += "(\\d{2})";
      order.push("m");
      i += 2;
    } else if (slice.toLowerCase().startsWith("dd")) {
      regex += "(\\d{2})";
      order.push("d");
      i += 2;
    } else {
      regex += escapeRegexChar(format[i]);
      i++;
    }
  }
  regex += "$";
  return { regex: new RegExp(regex), order };
}

export function parseDateFromFormat(
  value: string,
  format: string,
): Date | null {
  if (!value || !format) return null;
  const { regex, order } = buildParseFormat(format);
  const m = value.trim().match(regex);
  if (!m) return null;
  let y: number | undefined;
  let mo: number | undefined;
  let d: number | undefined;
  let ci = 1;
  for (const part of order) {
    const v = parseInt(m[ci++], 10);
    if (Number.isNaN(v)) return null;
    if (part === "y") y = v;
    else if (part === "m") mo = v - 1;
    else if (part === "d") d = v;
  }
  if (y === undefined || mo === undefined || d === undefined) return null;
  const dt = new Date(y, mo, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== d)
    return null;
  return dt;
}

/** Parse `value` against `format`, falling back to the Date constructor. */
export function parseDateValue(value: string, format: string): Date | null {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return null;
  const parsed = parseDateFromFormat(trimmed, format);
  if (parsed) return parsed;
  const fallback = new Date(trimmed);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

export function formatDate(d: Date, format: string): string {
  const yyyy = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  let out = "";
  let i = 0;
  while (i < format.length) {
    const slice = format.slice(i);
    if (slice.toLowerCase().startsWith("yyyy")) {
      out += yyyy;
      i += 4;
    } else if (slice.toLowerCase().startsWith("mm")) {
      out += mm;
      i += 2;
    } else if (slice.toLowerCase().startsWith("dd")) {
      out += dd;
      i += 2;
    } else {
      out += format[i];
      i++;
    }
  }
  return out;
}

export const dateKey = (d: Date): string =>
  d.getFullYear() +
  "-" +
  String(d.getMonth() + 1).padStart(2, "0") +
  "-" +
  String(d.getDate()).padStart(2, "0");

export function addDays(d: Date, n: number): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + n);
  return x;
}

export const addMonthsClamped = (d: Date, n: number): Date =>
  new Date(d.getFullYear(), d.getMonth() + n, d.getDate());

export function parseYmdLocal(ymd: string | null): Date | null {
  if (!ymd || typeof ymd !== "string") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
  if (!m) return null;
  const y = +m[1];
  const mo = +m[2] - 1;
  const day = +m[3];
  const dt = new Date(y, mo, day);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== day)
    return null;
  return dt;
}

/** True when `d` (local day) falls outside the [min, max] bounds. */
export function isDateDisabled(
  d: Date,
  min: Date | null,
  max: Date | null,
): boolean {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  if (min && t < min.getTime()) return true;
  if (max && t > max.getTime()) return true;
  return false;
}

const startOfDay = (d: Date): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

const keyToTime = (key: string): number => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return NaN;
  return new Date(+m[1], +m[2] - 1, +m[3]).getTime();
};

function startOfWeekSunday(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - x.getDay());
  return x;
}

function endOfWeekSunday(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + (6 - x.getDay()));
  return x;
}

function positionAnchoredPopup(
  anchor: HTMLElement,
  popup: HTMLElement,
  gap = 4,
): void {
  const padding = 8;
  const rect = anchor.getBoundingClientRect();

  let top = rect.bottom + gap;
  let left = rect.left;
  popup.style.top = top + "px";
  popup.style.left = left + "px";

  const popRect = popup.getBoundingClientRect();
  if (
    popRect.bottom > window.innerHeight - padding &&
    rect.top - popRect.height > padding
  ) {
    top = rect.top - popRect.height - gap;
    popup.style.top = top + "px";
  }

  const alignedRect = popup.getBoundingClientRect();
  left = rect.left;
  if (left + alignedRect.width > window.innerWidth - padding) {
    left = window.innerWidth - alignedRect.width - padding;
  }
  popup.style.left = Math.max(padding, left) + "px";
}

type ViewMode = "days" | "months" | "years";

export function useDatepicker(root: Ref<HTMLElement | null>): void {
  const cleanups: Array<() => void> = [];

  onMounted(() => {
    if (typeof window === "undefined") return;
    const host = root.value;
    if (!host) return;

    host
      .querySelectorAll<HTMLInputElement>(
        "[data-vd-datepicker], input[data-vd-datepicker-inline]",
      )
      .forEach((input) => initInstance(input, cleanups));
    host
      .querySelectorAll<HTMLElement>("[data-vd-datepicker-inline]")
      .forEach((el) => {
        if (!(el instanceof HTMLInputElement)) initInstance(el, cleanups);
      });
  });

  onUnmounted(() => {
    cleanups.forEach((fn) => fn());
    cleanups.length = 0;
  });
}

function initInstance(hostEl: HTMLElement, cleanups: Array<() => void>): void {
  const input = hostEl instanceof HTMLInputElement ? hostEl : null;
  const isInline = !input || hostEl.hasAttribute("data-vd-datepicker-inline");
  const rangeMode = hostEl.hasAttribute("data-vd-datepicker-range");
  const showFooter =
    hostEl.getAttribute("data-vd-datepicker-footer") === "true";
  const format =
    hostEl.getAttribute("data-vd-datepicker-format") || "YYYY-MM-DD";
  const minDate = parseYmdLocal(hostEl.getAttribute("data-vd-datepicker-min"));
  const maxDate = parseYmdLocal(hostEl.getAttribute("data-vd-datepicker-max"));
  // Events fire on the input when there is one, else on the inline container.
  const eventTarget: HTMLElement = input ?? hostEl;
  const anchorEl: HTMLElement = input ?? hostEl;

  const today = new Date();
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedDate: Date | null = null;
  let rangeStart: Date | null = null;
  let rangeEnd: Date | null = null;
  let hoverDate: Date | null = null;
  let viewMode: ViewMode = "days";
  let focusedDate: Date | null = null;
  let skipNextFocusOpen = false;
  let ignoreOutsideUntil = 0;

  const isDisabled = (d: Date): boolean => isDateDisabled(d, minDate, maxDate);

  const monthOutOfRange = (y: number, m: number): boolean => {
    if (!minDate && !maxDate) return false;
    const first = new Date(y, m, 1).getTime();
    const last = new Date(y, m + 1, 0).getTime();
    if (minDate && last < minDate.getTime()) return true;
    if (maxDate && first > maxDate.getTime()) return true;
    return false;
  };

  const yearRangeOutOfRange = (y0: number, y1: number): boolean => {
    if (!minDate && !maxDate) return false;
    const first = new Date(y0, 0, 1).getTime();
    const last = new Date(y1, 11, 31).getTime();
    if (minDate && last < minDate.getTime()) return true;
    if (maxDate && first > maxDate.getTime()) return true;
    return false;
  };

  const decadeOf = (y: number): number => Math.floor(y / 10) * 10;

  // Nav buttons are disabled when stepping in that direction would land
  // completely outside the min/max bounds.
  const canStepMonth = (dir: 1 | -1): boolean => {
    let m = viewMonth + dir;
    let y = viewYear;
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
    !yearRangeOutOfRange(viewYear + dir * span, viewYear + dir * span);
  const canStepDecade = (dir: 1 | -1): boolean => {
    const d = decadeOf(viewYear + dir * 10);
    return !yearRangeOutOfRange(d, d + 9);
  };
  const canStepCentury = (dir: 1 | -1): boolean => {
    const c = Math.floor((viewYear + dir * 100) / 100) * 100;
    return !yearRangeOutOfRange(c, c + 99);
  };

  const ensureMonthInRange = (
    y: number,
    m: number,
  ): { y: number; m: number } => {
    if (!minDate && !maxDate) return { y, m };
    const first = new Date(y, m, 1);
    const last = new Date(y, m + 1, 0);
    if (minDate && last.getTime() < minDate.getTime()) {
      return { y: minDate.getFullYear(), m: minDate.getMonth() };
    }
    if (maxDate && first.getTime() > maxDate.getTime()) {
      return { y: maxDate.getFullYear(), m: maxDate.getMonth() };
    }
    return { y, m };
  };

  const firstSelectableInMonth = (y: number, m: number): Date => {
    const last = new Date(y, m + 1, 0).getDate();
    for (let day = 1; day <= last; day++) {
      const dt = new Date(y, m, day);
      if (!isDisabled(dt)) return dt;
    }
    return new Date(y, m, 1);
  };

  const initialValue = input ? input.value : "";
  if (initialValue) {
    if (rangeMode) {
      const parts = initialValue
        .split(/\s+[–—-]\s+/)
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.length >= 2) {
        const s = parseDateValue(parts[0] ?? "", format);
        const e = parseDateValue(parts[1] ?? "", format);
        if (s) rangeStart = s;
        if (e) rangeEnd = e;
        const base = rangeStart ?? rangeEnd;
        if (base) {
          viewYear = base.getFullYear();
          viewMonth = base.getMonth();
        }
      } else {
        const parsed = parseDateValue(initialValue, format);
        if (parsed) {
          selectedDate = parsed;
          viewYear = parsed.getFullYear();
          viewMonth = parsed.getMonth();
        }
      }
    } else {
      const parsed = parseDateValue(initialValue, format);
      if (parsed) {
        selectedDate = parsed;
        viewYear = parsed.getFullYear();
        viewMonth = parsed.getMonth();
      }
    }
  }

  const clampedInit = ensureMonthInRange(viewYear, viewMonth);
  viewYear = clampedInit.y;
  viewMonth = clampedInit.m;

  const popup = document.createElement("div");
  popup.className =
    "vd-datepicker-popup" + (isInline ? " vd-datepicker-inline is-open" : "");
  popup.setAttribute("role", "dialog");
  popup.setAttribute("aria-label", "Choose date");
  popup.tabIndex = -1;
  popup.id = "dp-popup-" + Math.random().toString(36).slice(2, 9);
  popup.hidden = !isInline;

  let wrapper: HTMLElement;
  if (input) {
    let w = input.closest(".vd-suggest-wrapper") as HTMLElement | null;
    if (!w) {
      w = document.createElement("div");
      w.className = "vd-suggest-wrapper";
      w.style.position = "relative";
      w.style.display = "inline-block";
      input.parentNode?.insertBefore(w, input);
    }
    wrapper = w;
    if (!isInline) {
      let inputWrap = w.querySelector(
        ":scope > .vd-datepicker-input-wrap",
      ) as HTMLElement | null;
      if (!inputWrap) {
        inputWrap = document.createElement("div");
        inputWrap.className = "vd-datepicker-input-wrap";
        w.appendChild(inputWrap);
      }
      if (input.parentElement !== inputWrap) inputWrap.appendChild(input);
      if (!inputWrap.querySelector(".vd-datepicker-trigger-icon")) {
        const iconWrap = document.createElement("span");
        iconWrap.className = "vd-datepicker-trigger-icon";
        iconWrap.appendChild(createIcon("calendar"));
        inputWrap.appendChild(iconWrap);
      }
    }
  } else {
    wrapper = hostEl;
  }
  if (isInline) wrapper.appendChild(popup);
  else document.body.appendChild(popup);

  const isSameDay = (a: Date | null, b: Date | null): boolean =>
    !!a &&
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const applyRangeClasses = (): void => {
    if (!rangeMode || viewMode !== "days") return;
    const s = rangeStart ? startOfDay(rangeStart).getTime() : null;
    const e = rangeEnd ? startOfDay(rangeEnd).getTime() : null;
    const h = hoverDate ? startOfDay(hoverDate).getTime() : null;
    popup.querySelectorAll<HTMLElement>("[data-vd-date]").forEach((btn) => {
      btn.classList.remove("is-range-start", "is-range-end", "is-in-range");
      const t = keyToTime(btn.getAttribute("data-vd-date") ?? "");
      if (Number.isNaN(t)) return;
      if (s !== null && t === s) btn.classList.add("is-range-start");
      if (e !== null && t === e) btn.classList.add("is-range-end");
      if (s !== null && e !== null && t > s && t < e) {
        btn.classList.add("is-in-range");
      } else if (s !== null && e === null && h !== null && h !== s) {
        const lo = Math.min(s, h);
        const hi = Math.max(s, h);
        if (t > lo && t < hi) btn.classList.add("is-in-range");
        if (t === h && h !== s) btn.classList.add("is-range-end");
      }
    });
  };

  const pickDate = (date: Date): void => {
    if (rangeMode) {
      if (!rangeStart || rangeEnd) {
        rangeStart = startOfDay(date);
        rangeEnd = null;
        hoverDate = null;
        render();
        applyRangeClasses();
        return;
      }
      let s = startOfDay(rangeStart);
      let e = startOfDay(date);
      if (e.getTime() < s.getTime()) {
        const tmp = s;
        s = e;
        e = tmp;
      }
      rangeStart = s;
      rangeEnd = e;
      hoverDate = null;
      const formatted = formatDate(s, format) + " – " + formatDate(e, format);
      if (input) input.value = formatted;
      skipNextFocusOpen = true;
      close();
      eventTarget.dispatchEvent(
        new CustomEvent("datepicker:select", {
          bubbles: true,
          detail: { start: s, end: e, formatted },
        }),
      );
      eventTarget.dispatchEvent(new Event("change", { bubbles: true }));
      input?.focus();
      return;
    }
    selectedDate = date;
    viewYear = date.getFullYear();
    viewMonth = date.getMonth();
    if (input) input.value = formatDate(date, format);
    skipNextFocusOpen = true;
    close();
    eventTarget.dispatchEvent(
      new CustomEvent("datepicker:select", {
        bubbles: true,
        detail: {
          date,
          formatted: input ? input.value : formatDate(date, format),
        },
      }),
    );
    eventTarget.dispatchEvent(new Event("change", { bubbles: true }));
    input?.focus();
  };

  const onToday = (): void => {
    let target = startOfDay(new Date());
    if (isDisabled(target)) {
      if (minDate && target.getTime() < minDate.getTime())
        target = startOfDay(minDate);
      else if (maxDate && target.getTime() > maxDate.getTime())
        target = startOfDay(maxDate);
      if (isDisabled(target)) return;
    }
    viewYear = target.getFullYear();
    viewMonth = target.getMonth();
    focusedDate = target;
    pickDate(target);
  };

  const onClear = (): void => {
    if (input) input.value = "";
    selectedDate = null;
    rangeStart = null;
    rangeEnd = null;
    hoverDate = null;
    render();
    eventTarget.dispatchEvent(
      new CustomEvent("datepicker:clear", { bubbles: true }),
    );
    eventTarget.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const focusFocusedDay = (): void => {
    if (viewMode !== "days" || !focusedDate) return;
    const btn = popup.querySelector<HTMLElement>(
      '[data-vd-date="' + dateKey(focusedDate) + '"]',
    );
    if (
      btn &&
      !btn.classList.contains("is-outside") &&
      btn.getAttribute("aria-disabled") !== "true"
    ) {
      btn.focus();
    }
  };

  const skipDisabled = (d: Date, stepDir: number, maxSteps: number): Date => {
    let x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const step = stepDir > 0 ? 1 : -1;
    for (let i = 0; i < maxSteps; i++) {
      if (!isDisabled(x)) return x;
      x = addDays(x, step);
    }
    return d;
  };

  const createDayBtn = (
    day: number,
    outside: boolean,
    date: Date,
  ): HTMLButtonElement => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vd-datepicker-day";
    btn.textContent = String(day);
    btn.setAttribute("role", "gridcell");

    if (outside) {
      btn.classList.add("is-outside");
      btn.tabIndex = -1;
      btn.setAttribute("aria-disabled", "true");
      return btn;
    }

    btn.setAttribute("data-vd-date", dateKey(date));

    if (isSameDay(date, today)) btn.classList.add("is-today");
    if (!rangeMode && isSameDay(date, selectedDate))
      btn.classList.add("is-selected");
    if (rangeMode && rangeStart && isSameDay(date, rangeStart) && !rangeEnd)
      btn.classList.add("is-range-start");
    if (isDisabled(date)) {
      btn.classList.add("is-disabled");
      btn.setAttribute("aria-disabled", "true");
      btn.tabIndex = -1;
      return btn;
    }

    const isFocused = focusedDate && isSameDay(date, focusedDate);
    btn.tabIndex = isFocused ? 0 : -1;
    btn.addEventListener("click", () => {
      focusedDate = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
      );
      pickDate(date);
    });

    return btn;
  };

  const stepMonth = (dir: 1 | -1): void => {
    viewMonth += dir;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear--;
    } else if (viewMonth > 11) {
      viewMonth = 0;
      viewYear++;
    }
    const cl = ensureMonthInRange(viewYear, viewMonth);
    viewYear = cl.y;
    viewMonth = cl.m;
    render();
  };

  const stepYears = (n: number): void => {
    viewYear += n;
    const cl = ensureMonthInRange(viewYear, viewMonth);
    viewYear = cl.y;
    viewMonth = cl.m;
    render();
  };

  const render = (): void => {
    popup.innerHTML = "";

    const header = document.createElement("div");
    header.className = "vd-datepicker-header";

    const leftGroup = document.createElement("div");
    leftGroup.className = "vd-datepicker-nav-group";
    const rightGroup = document.createElement("div");
    rightGroup.className = "vd-datepicker-nav-group";

    const prevYearBtn = document.createElement("button");
    prevYearBtn.type = "button";
    prevYearBtn.className = "vd-datepicker-prev-year";
    prevYearBtn.appendChild(createIcon("chevrons-left"));

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "vd-datepicker-prev";
    prevBtn.appendChild(createIcon("chevron-left"));

    const title = document.createElement("button");
    title.type = "button";
    title.className = "vd-datepicker-title";

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "vd-datepicker-next";
    nextBtn.appendChild(createIcon("chevron-right"));

    const nextYearBtn = document.createElement("button");
    nextYearBtn.type = "button";
    nextYearBtn.className = "vd-datepicker-next-year";
    nextYearBtn.appendChild(createIcon("chevrons-right"));

    if (viewMode === "days") {
      const titleText = MONTHS[viewMonth] + " " + viewYear;
      title.textContent = titleText;
      title.setAttribute("aria-label", `${titleText}, Switch to month view`);
      prevBtn.setAttribute("aria-label", "Previous month");
      nextBtn.setAttribute("aria-label", "Next month");
      prevYearBtn.setAttribute("aria-label", "Previous year");
      nextYearBtn.setAttribute("aria-label", "Next year");
      prevBtn.disabled = !canStepMonth(-1);
      nextBtn.disabled = !canStepMonth(1);
      prevYearBtn.disabled = !canStepYear(-1);
      nextYearBtn.disabled = !canStepYear(1);
      title.addEventListener("click", () => {
        viewMode = "months";
        render();
      });
      prevBtn.addEventListener("click", () => stepMonth(-1));
      nextBtn.addEventListener("click", () => stepMonth(1));
      prevYearBtn.addEventListener("click", () => stepYears(-1));
      nextYearBtn.addEventListener("click", () => stepYears(1));
    } else if (viewMode === "months") {
      const titleText = String(viewYear);
      title.textContent = titleText;
      title.setAttribute("aria-label", `${titleText}, Switch to year view`);
      prevBtn.setAttribute("aria-label", "Previous year");
      nextBtn.setAttribute("aria-label", "Next year");
      prevYearBtn.setAttribute("aria-label", "Previous decade");
      nextYearBtn.setAttribute("aria-label", "Next decade");
      prevBtn.disabled = !canStepYear(-1);
      nextBtn.disabled = !canStepYear(1);
      prevYearBtn.disabled = !canStepYear(-1, 10);
      nextYearBtn.disabled = !canStepYear(1, 10);
      title.addEventListener("click", () => {
        viewMode = "years";
        render();
      });
      prevBtn.addEventListener("click", () => stepYears(-1));
      nextBtn.addEventListener("click", () => stepYears(1));
      prevYearBtn.addEventListener("click", () => stepYears(-10));
      nextYearBtn.addEventListener("click", () => stepYears(10));
    } else {
      const decadeStart = decadeOf(viewYear);
      const titleText = decadeStart + " - " + (decadeStart + 9);
      title.textContent = titleText;
      title.setAttribute("aria-label", `${titleText}, Return to day view`);
      prevBtn.setAttribute("aria-label", "Previous decade");
      nextBtn.setAttribute("aria-label", "Next decade");
      prevYearBtn.setAttribute("aria-label", "Previous century");
      nextYearBtn.setAttribute("aria-label", "Next century");
      prevBtn.disabled = !canStepDecade(-1);
      nextBtn.disabled = !canStepDecade(1);
      prevYearBtn.disabled = !canStepCentury(-1);
      nextYearBtn.disabled = !canStepCentury(1);
      title.addEventListener("click", () => {
        viewMode = "days";
        render();
      });
      prevBtn.addEventListener("click", () => stepYears(-10));
      nextBtn.addEventListener("click", () => stepYears(10));
      prevYearBtn.addEventListener("click", () => stepYears(-100));
      nextYearBtn.addEventListener("click", () => stepYears(100));
    }

    leftGroup.appendChild(prevYearBtn);
    leftGroup.appendChild(prevBtn);
    rightGroup.appendChild(nextBtn);
    rightGroup.appendChild(nextYearBtn);
    header.appendChild(leftGroup);
    header.appendChild(title);
    header.appendChild(rightGroup);
    popup.appendChild(header);

    if (viewMode === "days") {
      const gridWrap = document.createElement("div");
      gridWrap.className = "vd-datepicker-grid";
      gridWrap.setAttribute("role", "grid");
      gridWrap.setAttribute("aria-label", "Calendar");

      const weekdays = document.createElement("div");
      weekdays.className = "vd-datepicker-weekdays";
      weekdays.setAttribute("role", "row");
      DAYS.forEach((d) => {
        const span = document.createElement("span");
        span.setAttribute("role", "columnheader");
        span.setAttribute("aria-label", d);
        span.textContent = d;
        weekdays.appendChild(span);
      });
      gridWrap.appendChild(weekdays);

      const firstDay = new Date(viewYear, viewMonth, 1).getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();

      const cells: { day: number; outside: boolean; date: Date }[] = [];

      for (let i = firstDay - 1; i >= 0; i--) {
        const dayNum = daysInPrev - i;
        const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1;
        const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;
        cells.push({
          day: dayNum,
          outside: true,
          date: new Date(prevYear, prevMonth, dayNum),
        });
      }
      for (let d = 1; d <= daysInMonth; d++) {
        cells.push({
          day: d,
          outside: false,
          date: new Date(viewYear, viewMonth, d),
        });
      }
      const totalCells = firstDay + daysInMonth;
      const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
      for (let i = 1; i <= remaining; i++) {
        cells.push({
          day: i,
          outside: true,
          date: new Date(viewYear, viewMonth + 1, i),
        });
      }

      for (let r = 0; r < cells.length; r += 7) {
        const row = document.createElement("div");
        row.className = "vd-datepicker-row";
        row.setAttribute("role", "row");
        for (let c = 0; c < 7; c++) {
          const cell = cells[r + c];
          row.appendChild(createDayBtn(cell.day, cell.outside, cell.date));
        }
        gridWrap.appendChild(row);
      }
      popup.appendChild(gridWrap);
    } else if (viewMode === "months") {
      const grid = document.createElement("div");
      grid.className = "vd-datepicker-months";
      MONTHS.forEach((name, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "vd-datepicker-month-btn";
        btn.textContent = name.slice(0, 3);
        if (
          selectedDate &&
          selectedDate.getFullYear() === viewYear &&
          selectedDate.getMonth() === i
        ) {
          btn.classList.add("is-selected");
        }
        btn.addEventListener("click", () => {
          viewMonth = i;
          viewMode = "days";
          render();
        });
        grid.appendChild(btn);
      });
      popup.appendChild(grid);
    } else {
      const grid = document.createElement("div");
      grid.className = "vd-datepicker-years";
      const decadeStart = decadeOf(viewYear);
      for (let y = decadeStart - 1; y <= decadeStart + 10; y++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "vd-datepicker-year-btn";
        btn.textContent = String(y);
        if (selectedDate && selectedDate.getFullYear() === y)
          btn.classList.add("is-selected");
        if (y < decadeStart || y > decadeStart + 9) btn.style.opacity = "0.4";
        btn.addEventListener("click", () => {
          viewYear = y;
          viewMode = "months";
          render();
        });
        grid.appendChild(btn);
      }
      popup.appendChild(grid);
    }

    if (showFooter) {
      const footer = document.createElement("div");
      footer.className = "vd-datepicker-footer";
      const todayBtn = document.createElement("button");
      todayBtn.type = "button";
      todayBtn.className = "vd-datepicker-today-btn";
      todayBtn.textContent = "Today";
      todayBtn.addEventListener("click", onToday);
      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.className = "vd-datepicker-clear-btn";
      clearBtn.textContent = "Clear";
      clearBtn.addEventListener("click", onClear);
      footer.appendChild(todayBtn);
      footer.appendChild(clearBtn);
      popup.appendChild(footer);
    }

    applyRangeClasses();

    if (popup.classList.contains("is-open") && !isInline) {
      requestAnimationFrame(positionPopup);
    }
  };

  const handleGridKeydown = (e: KeyboardEvent): void => {
    if (!popup.classList.contains("is-open") || viewMode !== "days") return;
    const grid = popup.querySelector(".vd-datepicker-grid");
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
      if (isInline) return;
      e.preventDefault();
      e.stopPropagation();
      skipNextFocusOpen = true;
      close();
      input?.focus();
      return;
    }

    if (!focusedDate) focusedDate = firstSelectableInMonth(viewYear, viewMonth);

    if (key === "Enter" || key === " ") {
      e.preventDefault();
      if (focusedDate && !isDisabled(focusedDate)) {
        pickDate(
          new Date(
            focusedDate.getFullYear(),
            focusedDate.getMonth(),
            focusedDate.getDate(),
          ),
        );
      }
      return;
    }

    e.preventDefault();

    let next = new Date(
      focusedDate.getFullYear(),
      focusedDate.getMonth(),
      focusedDate.getDate(),
    );
    let skipDir = 1;

    if (key === "ArrowLeft") {
      next = addDays(next, -1);
      skipDir = -1;
    } else if (key === "ArrowRight") {
      next = addDays(next, 1);
      skipDir = 1;
    } else if (key === "ArrowUp") {
      next = addDays(next, -7);
      skipDir = -1;
    } else if (key === "ArrowDown") {
      next = addDays(next, 7);
      skipDir = 1;
    } else if (key === "Home") {
      next = startOfWeekSunday(next);
      skipDir = 1;
    } else if (key === "End") {
      next = endOfWeekSunday(next);
      skipDir = -1;
    } else if (key === "PageUp") {
      next = addMonthsClamped(next, -1);
      skipDir = -1;
    } else if (key === "PageDown") {
      next = addMonthsClamped(next, 1);
      skipDir = 1;
    }

    next = skipDisabled(next, skipDir, 400);

    if (next.getMonth() !== viewMonth || next.getFullYear() !== viewYear) {
      viewYear = next.getFullYear();
      viewMonth = next.getMonth();
      const cl = ensureMonthInRange(viewYear, viewMonth);
      viewYear = cl.y;
      viewMonth = cl.m;
    }

    focusedDate = next;
    render();
    requestAnimationFrame(focusFocusedDay);
  };

  const handlePopupMouseover = (e: MouseEvent): void => {
    if (!rangeMode || viewMode !== "days" || !rangeStart || rangeEnd) return;
    if (!popup.classList.contains("is-open")) return;
    const btn = (e.target as HTMLElement).closest?.(
      "[data-vd-date]",
    ) as HTMLElement | null;
    if (!btn || !popup.contains(btn)) return;
    const t = keyToTime(btn.getAttribute("data-vd-date") ?? "");
    if (Number.isNaN(t)) return;
    const hovered = new Date(t);
    hoverDate = new Date(
      hovered.getFullYear(),
      hovered.getMonth(),
      hovered.getDate(),
    );
    applyRangeClasses();
  };

  const positionPopup = (): void => {
    if (isInline || !popup.classList.contains("is-open")) return;
    positionAnchoredPopup(anchorEl, popup);
  };
  const repositionHandler = (): void => positionPopup();
  const markIgnoreOutside = (): void => {
    ignoreOutsideUntil = Date.now() + 100;
  };

  const open = (): void => {
    if (isInline) {
      render();
      return;
    }
    markIgnoreOutside();
    viewMode = "days";
    const base = selectedDate ?? rangeStart ?? rangeEnd;
    if (base) {
      viewYear = base.getFullYear();
      viewMonth = base.getMonth();
    }
    const cl = ensureMonthInRange(viewYear, viewMonth);
    viewYear = cl.y;
    viewMonth = cl.m;

    focusedDate = base
      ? new Date(base.getFullYear(), base.getMonth(), base.getDate())
      : firstSelectableInMonth(viewYear, viewMonth);

    render();
    popup.classList.add("is-open");
    popup.hidden = false;
    input?.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => {
      positionPopup();
      focusFocusedDay();
    });
  };

  const close = (): void => {
    if (isInline) return;
    popup.classList.remove("is-open");
    popup.hidden = true;
    input?.setAttribute("aria-expanded", "false");
    viewMode = "days";
  };

  const focusHandler = (): void => {
    if (skipNextFocusOpen) {
      skipNextFocusOpen = false;
      return;
    }
    open();
  };
  const clickHandler = (): void => {
    if (isInline) return;
    if (!popup.classList.contains("is-open")) open();
  };

  const isOpenAnchorTarget = (target: EventTarget | null): boolean => {
    if (!target || !(target instanceof Node)) return false;
    if (target === input || wrapper.contains(target) || popup.contains(target))
      return true;
    const inputId = input?.id;
    if (inputId) {
      const label = document.querySelector(
        'label[for="' + inputId.replace(/"/g, '\\"') + '"]',
      );
      if (label && (target === label || label.contains(target))) return true;
    }
    return false;
  };

  const outsideHandler = (e: Event): void => {
    if (isInline) return;
    if (Date.now() < ignoreOutsideUntil) return;
    if (!isOpenAnchorTarget(e.target)) close();
  };
  const escHandler = (e: KeyboardEvent): void => {
    if (isInline) return;
    if (e.key === "Escape" && popup.classList.contains("is-open")) {
      skipNextFocusOpen = true;
      close();
      input?.focus();
    }
  };

  if (input) {
    input.addEventListener("focus", focusHandler);
    input.addEventListener("click", clickHandler);
  }
  document.addEventListener("click", outsideHandler, true);
  document.addEventListener("keydown", escHandler);
  popup.addEventListener("keydown", handleGridKeydown);
  popup.addEventListener("mouseover", handlePopupMouseover);
  window.addEventListener("resize", repositionHandler);
  window.addEventListener("scroll", repositionHandler, true);

  if (input) {
    if (!input.hasAttribute("role")) {
      input.setAttribute("role", "combobox");
    }
    input.setAttribute("aria-haspopup", "dialog");
    input.setAttribute("aria-expanded", isInline ? "true" : "false");
    input.setAttribute("aria-controls", popup.id);
    input.setAttribute("autocomplete", "off");
  }

  if (isInline) render();

  cleanups.push(
    () => input?.removeEventListener("focus", focusHandler),
    () => input?.removeEventListener("click", clickHandler),
    () => document.removeEventListener("click", outsideHandler, true),
    () => document.removeEventListener("keydown", escHandler),
    () => popup.removeEventListener("keydown", handleGridKeydown),
    () => popup.removeEventListener("mouseover", handlePopupMouseover),
    () => window.removeEventListener("resize", repositionHandler),
    () => window.removeEventListener("scroll", repositionHandler, true),
    () => popup.remove(),
  );
}
