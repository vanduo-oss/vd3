import { onMounted, onUnmounted, type Ref } from "vue";
import { resolveIcon } from "./useIconPack";

/**
 * Ports framework/js/components/timepicker.js — scans `root` for
 * `[data-vd-timepicker]` inputs (and `[data-vd-timepicker-inline]` containers)
 * and attaches a time-selection popup (12h/24h format, configurable minute
 * step). The popup is appended to `document.body` (position:fixed) and
 * anchored under the input — or rendered inline with
 * `data-vd-timepicker-inline`. Two modes are supported:
 *  - `list` (default, 100% backward compatible): a scrollable single-column
 *    listbox of `step`-interval slots.
 *  - `columns` (`data-vd-timepicker-mode="columns"`): Hr / Min / (AM-PM)
 *    columns of selectable cell pills.
 * An opt-in footer (`data-vd-timepicker-footer="true"`) adds Now / Clear
 * buttons. Opens on focus, selects on click, closes on outside-click /
 * Escape, repositions on scroll/resize, and flags closed popups with the
 * `hidden` attribute.
 *
 * Fix-to-documented-intent: `timepicker:select` fires the documented
 * `{ time, hours, minutes }` detail (the Vanilla JS fired `{ display, value }`,
 * so the documented `event.detail.time/hours/minutes` were undefined).
 */

export interface TimeSlot {
  readonly display: string;
  readonly value: string;
  readonly hours: number;
  readonly minutes: number;
}

const pad2 = (n: number): string => String(n).padStart(2, "0");

/** 12h display for a 24h hour: `1:05 PM` style. */
export function formatTimeSlot(
  hours: number,
  minutes: number,
  is24h: boolean,
): string {
  const mm = pad2(minutes);
  if (is24h) return pad2(hours) + ":" + mm;
  const period = hours < 12 ? "AM" : "PM";
  const h12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  return h12 + ":" + mm + " " + period;
}

/** Build every slot for a day at the given minute `step`. */
export function buildTimeSlots(is24h: boolean, step: number): TimeSlot[] {
  const safeStep = step > 0 && step <= 60 ? step : 30;
  const slots: TimeSlot[] = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += safeStep) {
      slots.push({
        display: formatTimeSlot(h, m, is24h),
        value: pad2(h) + ":" + pad2(m),
        hours: h,
        minutes: m,
      });
    }
  }
  return slots;
}

/** Parse `HH:MM` or `h:MM AM/PM` into 24h `{ hours, minutes }`. */
export function parseTimeValue(
  value: string,
): { hours: number; minutes: number } | null {
  const m = /(\d{1,2}):(\d{2})(?:\s*([AaPp])\.?[Mm]\.?)?/.exec(
    (value ?? "").trim(),
  );
  if (!m) return null;
  let h = parseInt(m[1] ?? "0", 10);
  const min = parseInt(m[2] ?? "0", 10);
  if (Number.isNaN(h) || Number.isNaN(min) || h > 23 || min > 59) return null;
  const mer = (m[3] ?? "").toLowerCase();
  if (mer === "p" && h < 12) h += 12;
  if (mer === "a" && h === 12) h = 0;
  return { hours: h, minutes: min };
}

/** Snap minutes to the nearest multiple of `step` (used by the Now button). */
export function snapMinutesToStep(
  hours: number,
  minutes: number,
  step: number,
): { hours: number; minutes: number } {
  const safeStep = step > 0 && step <= 60 ? step : 30;
  const total = hours * 60 + Math.round(minutes / safeStep) * safeStep;
  return { hours: Math.floor(total / 60) % 24, minutes: total % 60 };
}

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

function positionAnchoredPopup(
  anchor: HTMLElement,
  popup: HTMLElement,
  gap = 4,
): void {
  const padding = 8;
  const rect = anchor.getBoundingClientRect();
  popup.style.minWidth = Math.max(rect.width, 0) + "px";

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

type PickerMode = "list" | "columns";

export function useTimepicker(root: Ref<HTMLElement | null>): void {
  const cleanups: Array<() => void> = [];

  onMounted(() => {
    if (typeof window === "undefined") return;
    const host = root.value;
    if (!host) return;

    host
      .querySelectorAll<HTMLInputElement>(
        "[data-vd-timepicker], input[data-vd-timepicker-inline]",
      )
      .forEach((input) => initInstance(input, cleanups));
    host
      .querySelectorAll<HTMLElement>("[data-vd-timepicker-inline]")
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
  const isInline = !input || hostEl.hasAttribute("data-vd-timepicker-inline");
  const mode: PickerMode =
    hostEl.getAttribute("data-vd-timepicker-mode") === "columns"
      ? "columns"
      : "list";
  const showFooter =
    hostEl.getAttribute("data-vd-timepicker-footer") === "true";
  const is24h = hostEl.getAttribute("data-vd-timepicker-format") === "24h";
  const stepAttr = parseInt(
    hostEl.getAttribute("data-vd-timepicker-step") || "",
    10,
  );
  const step =
    Number.isNaN(stepAttr) || stepAttr <= 0
      ? mode === "columns"
        ? 5
        : 30
      : stepAttr;

  const eventTarget: HTMLElement = input ?? hostEl;
  const anchorEl: HTMLElement = input ?? hostEl;

  const popup = document.createElement("div");
  popup.className =
    "vd-timepicker-popup" + (isInline ? " vd-timepicker-inline is-open" : "");
  popup.id = "tp-popup-" + Math.random().toString(36).slice(2, 9);
  popup.hidden = !isInline;
  if (mode === "list") {
    popup.setAttribute("role", "listbox");
  } else {
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-label", "Choose time");
  }

  // Wrap the input so the trailing clock trigger icon can be injected.
  let inputWrap: HTMLElement | null = null;
  if (input) {
    let w = input.closest(".vd-timepicker-input-wrap") as HTMLElement | null;
    if (!w) {
      w = document.createElement("div");
      w.className = "vd-timepicker-input-wrap";
      input.parentNode?.insertBefore(w, input);
      w.appendChild(input);
    }
    inputWrap = w;
    if (!isInline && !w.querySelector(".vd-timepicker-trigger-icon")) {
      const iconWrap = document.createElement("span");
      iconWrap.className = "vd-timepicker-trigger-icon";
      iconWrap.appendChild(createIcon("clock"));
      w.appendChild(iconWrap);
    }
    if (isInline) {
      w.parentNode?.insertBefore(popup, w.nextSibling);
    } else {
      document.body.appendChild(popup);
    }
  } else {
    hostEl.appendChild(popup);
  }

  // Current selection state (24h). Seeded from a pre-filled input value.
  const seeded = input ? parseTimeValue(input.value) : null;
  let currentH = seeded ? seeded.hours : 0;
  let currentM = seeded ? seeded.minutes : 0;

  // Roving highlight state for keyboard navigation (list mode).
  let itemEls: HTMLElement[] = [];
  let highlighted = -1;

  const times: TimeSlot[] = buildTimeSlots(is24h, step);

  const dispatchSelect = (
    display: string,
    hours: number,
    minutes: number,
  ): void => {
    eventTarget.dispatchEvent(
      new CustomEvent("timepicker:select", {
        bubbles: true,
        detail: { time: display, hours, minutes },
      }),
    );
    eventTarget.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const applySelection = (closeAfter: boolean): void => {
    const display = formatTimeSlot(currentH, currentM, is24h);
    if (input) input.value = display;
    if (mode === "columns") renderColumns();
    else renderList();
    if (closeAfter) close();
    dispatchSelect(display, currentH, currentM);
  };

  const selectAt = (index: number): void => {
    const t = times[index];
    const item = itemEls[index];
    if (!t || !item) return;
    currentH = t.hours;
    currentM = t.minutes;
    if (input) input.value = t.display;
    itemEls.forEach((i) => {
      i.classList.remove("is-selected");
      i.removeAttribute("aria-selected");
    });
    item.classList.add("is-selected");
    item.setAttribute("aria-selected", "true");
    close();
    dispatchSelect(t.display, t.hours, t.minutes);
  };

  const highlight = (index: number): void => {
    itemEls.forEach((i) => i.classList.remove("is-highlighted"));
    if (index >= 0 && index < itemEls.length) {
      highlighted = index;
      itemEls[index]!.classList.add("is-highlighted");
      if (input)
        input.setAttribute("aria-activedescendant", itemEls[index]!.id);
      itemEls[index]!.scrollIntoView({ block: "nearest" });
    } else {
      highlighted = -1;
      input?.removeAttribute("aria-activedescendant");
    }
  };

  const renderList = (): void => {
    popup.innerHTML = "";
    itemEls = [];
    highlighted = -1;
    input?.removeAttribute("aria-activedescendant");
    const list = document.createElement("div");
    list.className = "vd-timepicker-list";
    times.forEach((t, i) => {
      const item = document.createElement("div");
      item.className = "vd-timepicker-item";
      item.setAttribute("role", "option");
      item.id = popup.id + "-item-" + i;
      item.textContent = t.display;
      if (
        input &&
        (input.value === t.value ||
          input.value === t.display ||
          (parseTimeValue(input.value)?.hours === t.hours &&
            parseTimeValue(input.value)?.minutes === t.minutes))
      ) {
        item.classList.add("is-selected");
        item.setAttribute("aria-selected", "true");
      }
      item.addEventListener("click", () => selectAt(i));
      list.appendChild(item);
      itemEls.push(item);
    });
    popup.appendChild(list);
    if (showFooter) popup.appendChild(buildFooter());
  };

  interface ColumnOption {
    label: string;
    value: number;
  }
  interface ColumnDef {
    key: "hour" | "minute" | "period";
    label: string;
    options: ColumnOption[];
  }

  const buildColumns = (): ColumnDef[] => {
    const minuteOptions: ColumnOption[] = [];
    for (let m = 0; m < 60; m += step) {
      minuteOptions.push({ label: pad2(m), value: m });
    }
    if (is24h) {
      const hourOptions: ColumnOption[] = [];
      for (let h = 0; h < 24; h++)
        hourOptions.push({ label: pad2(h), value: h });
      return [
        { key: "hour", label: "Hr", options: hourOptions },
        { key: "minute", label: "Min", options: minuteOptions },
      ];
    }
    const hourOptions: ColumnOption[] = [];
    for (let h = 1; h <= 12; h++)
      hourOptions.push({ label: pad2(h), value: h });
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
  };

  const isCellSelected = (col: ColumnDef, opt: ColumnOption): boolean => {
    if (col.key === "minute") return opt.value === currentM;
    if (col.key === "period") return (currentH < 12 ? 0 : 12) === opt.value;
    if (is24h) return opt.value === currentH;
    const h12 = currentH % 12 === 0 ? 12 : currentH % 12;
    return opt.value === h12;
  };

  const onCellClick = (col: ColumnDef, opt: ColumnOption): void => {
    if (col.key === "minute") {
      currentM = opt.value;
    } else if (col.key === "period") {
      if (opt.value === 0 && currentH >= 12) currentH -= 12;
      else if (opt.value === 12 && currentH < 12) currentH += 12;
    } else if (is24h) {
      currentH = opt.value;
    } else {
      const periodOffset = currentH < 12 ? 0 : 12;
      currentH = (opt.value % 12) + periodOffset;
    }
    applySelection(false);
  };

  const renderColumns = (): void => {
    popup.innerHTML = "";
    const colsWrap = document.createElement("div");
    colsWrap.className = "vd-timepicker-columns";
    buildColumns().forEach((col) => {
      const wrap = document.createElement("div");
      wrap.className = "vd-timepicker-col-wrap";
      const header = document.createElement("div");
      header.className = "vd-timepicker-col-header";
      header.textContent = col.label;
      const colEl = document.createElement("div");
      colEl.className = "vd-timepicker-col";
      colEl.setAttribute("role", "listbox");
      colEl.setAttribute("aria-label", col.label);
      col.options.forEach((opt) => {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "vd-timepicker-cell";
        cell.setAttribute("role", "option");
        cell.textContent = opt.label;
        if (isCellSelected(col, opt)) {
          cell.classList.add("is-selected");
          cell.setAttribute("aria-selected", "true");
        } else {
          cell.setAttribute("aria-selected", "false");
        }
        cell.addEventListener("click", () => onCellClick(col, opt));
        colEl.appendChild(cell);
      });
      wrap.appendChild(header);
      wrap.appendChild(colEl);
      colsWrap.appendChild(wrap);
    });
    popup.appendChild(colsWrap);
    if (showFooter) popup.appendChild(buildFooter());
    const selected = popup.querySelector(".is-selected");
    selected?.scrollIntoView({ block: "center" });
  };

  const render = (): void => {
    if (mode === "columns") renderColumns();
    else renderList();
  };

  const onNow = (): void => {
    const now = new Date();
    const snapped = snapMinutesToStep(now.getHours(), now.getMinutes(), step);
    currentH = snapped.hours;
    currentM = snapped.minutes;
    applySelection(mode === "list");
  };

  const onClear = (): void => {
    if (input) input.value = "";
    currentH = 0;
    currentM = 0;
    render();
    eventTarget.dispatchEvent(
      new CustomEvent("timepicker:clear", { bubbles: true }),
    );
    eventTarget.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const buildFooter = (): HTMLElement => {
    const footer = document.createElement("div");
    footer.className = "vd-timepicker-footer";
    const nowBtn = document.createElement("button");
    nowBtn.type = "button";
    nowBtn.className = "vd-timepicker-now-btn";
    nowBtn.textContent = "Now";
    nowBtn.addEventListener("click", onNow);
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "vd-timepicker-clear-btn";
    clearBtn.textContent = "Clear";
    clearBtn.addEventListener("click", onClear);
    footer.appendChild(nowBtn);
    footer.appendChild(clearBtn);
    return footer;
  };

  const positionPopup = (): void => {
    if (isInline || !popup.classList.contains("is-open")) return;
    positionAnchoredPopup(anchorEl, popup);
  };

  const open = (): void => {
    if (isInline) {
      render();
      return;
    }
    render();
    popup.classList.add("is-open");
    popup.hidden = false;
    input?.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => {
      positionPopup();
      const selected = popup.querySelector(".is-selected");
      if (selected) selected.scrollIntoView({ block: "center" });
    });
  };

  const close = (): void => {
    if (isInline) return;
    popup.classList.remove("is-open");
    popup.hidden = true;
    input?.setAttribute("aria-expanded", "false");
    highlighted = -1;
    input?.removeAttribute("aria-activedescendant");
    itemEls.forEach((i) => i.classList.remove("is-highlighted"));
  };

  const focusHandler = (): void => open();
  const outsideHandler = (e: Event): void => {
    if (isInline) return;
    const target = e.target as Node;
    const inside =
      (input && input.contains(target)) ||
      (inputWrap && inputWrap.contains(target)) ||
      popup.contains(target);
    if (!inside) close();
  };
  const escHandler = (e: KeyboardEvent): void => {
    if (isInline) return;
    if (e.key === "Escape") close();
  };
  // Keyboard selection on the (read-only) input, mirroring useSuggest:
  // Arrow keys move a roving highlight, Enter picks the highlighted
  // option, Escape closes. Without this, keyboard users could open the
  // listbox but never choose a time.
  const keyHandler = (e: KeyboardEvent): void => {
    if (!popup.classList.contains("is-open")) {
      if (e.key === "ArrowDown") {
        open();
        e.preventDefault();
      }
      return;
    }
    if (mode === "columns") {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const first = popup.querySelector<HTMLElement>(".vd-timepicker-cell");
        first?.focus();
      }
      return;
    }
    const total = itemEls.length;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        highlight(highlighted < total - 1 ? highlighted + 1 : 0);
        break;
      case "ArrowUp":
        e.preventDefault();
        highlight(highlighted > 0 ? highlighted - 1 : total - 1);
        break;
      case "Enter":
        e.preventDefault();
        if (highlighted >= 0) selectAt(highlighted);
        break;
      // Escape closes via the document-level escHandler — handling it
      // here too would call close() twice during event bubbling.
    }
  };
  const repositionHandler = (): void => positionPopup();

  if (input) {
    input.addEventListener("focus", focusHandler);
    input.addEventListener("keydown", keyHandler);
  }
  document.addEventListener("click", outsideHandler, true);
  document.addEventListener("keydown", escHandler);
  window.addEventListener("resize", repositionHandler);
  window.addEventListener("scroll", repositionHandler, true);
  if (input) {
    input.setAttribute("aria-haspopup", mode === "list" ? "listbox" : "dialog");
    input.setAttribute("aria-expanded", isInline ? "true" : "false");
    input.setAttribute("aria-controls", popup.id);
    input.setAttribute("autocomplete", "off");
    input.readOnly = true;
  }

  if (isInline) render();

  cleanups.push(
    () => input?.removeEventListener("focus", focusHandler),
    () => input?.removeEventListener("keydown", keyHandler),
    () => document.removeEventListener("click", outsideHandler, true),
    () => document.removeEventListener("keydown", escHandler),
    () => window.removeEventListener("resize", repositionHandler),
    () => window.removeEventListener("scroll", repositionHandler, true),
    () => popup.remove(),
  );
}
