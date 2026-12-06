import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, ref } from "vue";
import { mount, type VueWrapper } from "@vue/test-utils";
import { useDatepicker } from "../../src/composables/useDatepicker";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

// useDatepicker builds a fixed-position popup appended to document.body and
// uses requestAnimationFrame for positioning/focus. rAF is stubbed to run
// synchronously so rendering + focus are deterministic; the host is attached
// to the document so button focus updates document.activeElement.
interface SelectDetail {
  date: Date;
  formatted: string;
}

let active: VueWrapper | null = null;

const mountDp = (attrs: Record<string, string>): VueWrapper => {
  const Comp = defineComponent({
    setup() {
      const root = ref<HTMLElement | null>(null);
      useDatepicker(root);
      return () =>
        h("div", { ref: root }, [
          h("input", { "data-vd-datepicker": "", ...attrs }),
        ]);
    },
  });
  const wrapper = mount(Comp, { attachTo: document.body });
  active = wrapper;
  return wrapper;
};

const getInput = (wrapper: VueWrapper): HTMLInputElement =>
  wrapper.get("input").element as HTMLInputElement;

const getPopup = (): HTMLElement => {
  const popup = document.body.querySelector<HTMLElement>(
    ".vd-datepicker-popup",
  );
  if (!popup) throw new Error("popup not found");
  return popup;
};

const isOpen = (popup: HTMLElement): boolean =>
  popup.classList.contains("is-open");

const fireFocus = (input: HTMLInputElement): void => {
  input.dispatchEvent(new FocusEvent("focus"));
};

const clickEl = (el: Element): void => {
  el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
};

const keydown = (el: Element, key: string): boolean =>
  el.dispatchEvent(
    new KeyboardEvent("keydown", { key, cancelable: true, bubbles: true }),
  );

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback): number => {
    cb(0);
    return 0;
  });
});

afterEach(() => {
  if (active) {
    active.unmount();
    active = null;
  }
  // Safety net: drop any popup a failed test left attached.
  document.body
    .querySelectorAll(".vd-datepicker-popup")
    .forEach((p) => p.remove());
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("useDatepicker", () => {
  it("wires ARIA attributes on the input and appends a dialog popup", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    const input = getInput(wrapper);

    expect(input.getAttribute("aria-haspopup")).toBe("dialog");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.getAttribute("autocomplete")).toBe("off");
    expect(input.closest(".vd-suggest-wrapper")).not.toBeNull();

    const popup = getPopup();
    expect(popup.getAttribute("role")).toBe("dialog");
    expect(popup.getAttribute("aria-label")).toBe("Choose date");
    expect(popup.tabIndex).toBe(-1);
  });

  it("opens the day view on focus with weekday headers and a titled month", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    const input = getInput(wrapper);
    fireFocus(input);

    const popup = getPopup();
    expect(isOpen(popup)).toBe(true);
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(popup.querySelector(".vd-datepicker-grid")).not.toBeNull();
    expect(popup.querySelectorAll('[role="columnheader"]')).toHaveLength(7);
    expect(popup.querySelector(".vd-datepicker-title")?.textContent).toBe(
      "July 2026",
    );
  });

  it("opens on click when closed", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    const input = getInput(wrapper);
    const popup = getPopup();
    expect(isOpen(popup)).toBe(false);
    clickEl(input);
    expect(isOpen(popup)).toBe(true);
  });

  it("selects a day: sets the input value, closes, and emits datepicker:select + change", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    const input = getInput(wrapper);
    let detail: SelectDetail | null = null;
    let changed = 0;
    input.addEventListener("datepicker:select", (e: Event) => {
      detail = (e as CustomEvent<SelectDetail>).detail;
    });
    input.addEventListener("change", () => {
      changed++;
    });

    fireFocus(input);
    const popup = getPopup();
    const day = popup.querySelector<HTMLElement>('[data-vd-date="2026-07-20"]');
    expect(day).not.toBeNull();
    clickEl(day!);

    expect(input.value).toBe("2026-07-20");
    expect(isOpen(popup)).toBe(false);
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(changed).toBe(1);
    expect(detail).not.toBeNull();
    const d = detail as unknown as SelectDetail;
    expect(d.formatted).toBe("2026-07-20");
    expect(d.date.getFullYear()).toBe(2026);
    expect(d.date.getMonth()).toBe(6);
    expect(d.date.getDate()).toBe(20);
  });

  it("honours a custom YYYY/MM/DD format for parsing the value and formatting output", () => {
    const wrapper = mountDp({
      value: "2026/07/15",
      "data-vd-datepicker-format": "YYYY/MM/DD",
    });
    const input = getInput(wrapper);
    let detail: SelectDetail | null = null;
    input.addEventListener("datepicker:select", (e: Event) => {
      detail = (e as CustomEvent<SelectDetail>).detail;
    });

    fireFocus(input);
    const popup = getPopup();
    // The value was parsed as July 2026.
    expect(popup.querySelector(".vd-datepicker-title")?.textContent).toBe(
      "July 2026",
    );
    const day = popup.querySelector<HTMLElement>('[data-vd-date="2026-07-20"]');
    clickEl(day!);

    expect(input.value).toBe("2026/07/20");
    expect((detail as unknown as SelectDetail).formatted).toBe("2026/07/20");
  });

  it("disables days outside the min/max range", () => {
    const wrapper = mountDp({
      value: "2026-07-15",
      "data-vd-datepicker-min": "2026-07-10",
      "data-vd-datepicker-max": "2026-07-20",
    });
    const input = getInput(wrapper);
    fireFocus(input);
    const popup = getPopup();

    const below = popup.querySelector<HTMLElement>(
      '[data-vd-date="2026-07-05"]',
    )!;
    const inRange = popup.querySelector<HTMLElement>(
      '[data-vd-date="2026-07-15"]',
    )!;
    const above = popup.querySelector<HTMLElement>(
      '[data-vd-date="2026-07-25"]',
    )!;

    expect(below.classList.contains("is-disabled")).toBe(true);
    expect(below.getAttribute("aria-disabled")).toBe("true");
    expect(below.tabIndex).toBe(-1);

    expect(above.classList.contains("is-disabled")).toBe(true);
    expect(inRange.classList.contains("is-disabled")).toBe(false);
  });

  it("navigates between months with the prev/next header buttons", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();

    clickEl(popup.querySelector(".vd-datepicker-next")!);
    expect(popup.querySelector(".vd-datepicker-title")?.textContent).toBe(
      "August 2026",
    );
    clickEl(popup.querySelector(".vd-datepicker-prev")!);
    expect(popup.querySelector(".vd-datepicker-title")?.textContent).toBe(
      "July 2026",
    );
  });

  it("switches to the month view via the title and back to days when a month is picked", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();

    clickEl(popup.querySelector(".vd-datepicker-title")!);
    const months = popup.querySelectorAll<HTMLElement>(
      ".vd-datepicker-month-btn",
    );
    expect(months).toHaveLength(12);

    clickEl(months[2]); // March
    expect(popup.querySelector(".vd-datepicker-grid")).not.toBeNull();
    expect(popup.querySelector(".vd-datepicker-title")?.textContent).toBe(
      "March 2026",
    );
  });

  it("switches from month view to the decade (years) view via the title", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();

    clickEl(popup.querySelector(".vd-datepicker-title")!); // -> months
    clickEl(popup.querySelector(".vd-datepicker-title")!); // -> years
    const years = popup.querySelectorAll<HTMLElement>(
      ".vd-datepicker-year-btn",
    );
    expect(years).toHaveLength(12);
    expect(popup.querySelector(".vd-datepicker-title")?.textContent).toBe(
      "2020 - 2029",
    );
  });

  it("moves grid focus with ArrowRight and preventDefaults the key", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();

    const focused = popup.querySelector<HTMLElement>(
      '[data-vd-date="2026-07-15"]',
    )!;
    expect(document.activeElement).toBe(focused);

    const prevented = keydown(focused, "ArrowRight");
    expect(prevented).toBe(false); // preventDefault
    expect(
      (document.activeElement as HTMLElement).getAttribute("data-vd-date"),
    ).toBe("2026-07-16");
  });

  const focusedDate = (): string | null =>
    (document.activeElement as HTMLElement).getAttribute("data-vd-date");
  const title = (popup: HTMLElement): string | undefined =>
    popup.querySelector(".vd-datepicker-title")?.textContent ?? undefined;

  it("ArrowDown/ArrowUp move focus by 7 days within the month", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();
    const start = popup.querySelector<HTMLElement>(
      '[data-vd-date="2026-07-15"]',
    )!;
    expect(document.activeElement).toBe(start);

    keydown(document.activeElement!, "ArrowDown"); // +7
    expect(focusedDate()).toBe("2026-07-22");
    keydown(document.activeElement!, "ArrowUp"); // -7, back to 07-15
    expect(focusedDate()).toBe("2026-07-15");
  });

  it("ArrowUp across the top of the month re-renders the previous month", () => {
    const wrapper = mountDp({ value: "2026-07-05" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();

    keydown(document.activeElement!, "ArrowUp"); // 07-05 -> 06-28
    expect(title(popup)).toBe("June 2026");
    expect(focusedDate()).toBe("2026-06-28");
  });

  it("ArrowDown across the end of the month re-renders the next month", () => {
    const wrapper = mountDp({ value: "2026-07-28" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();

    keydown(document.activeElement!, "ArrowDown"); // 07-28 -> 08-04
    expect(title(popup)).toBe("August 2026");
    expect(focusedDate()).toBe("2026-08-04");
  });

  it("Home/End move focus to the Sunday/Saturday of the focused week", () => {
    const wrapper = mountDp({ value: "2026-07-15" }); // Wednesday
    fireFocus(getInput(wrapper));

    keydown(document.activeElement!, "Home");
    expect(focusedDate()).toBe("2026-07-12"); // Sunday
    keydown(document.activeElement!, "End");
    expect(focusedDate()).toBe("2026-07-18"); // Saturday
  });

  it("PageUp/PageDown move focus by one month", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();

    keydown(document.activeElement!, "PageUp"); // -1 month
    expect(title(popup)).toBe("June 2026");
    expect(focusedDate()).toBe("2026-06-15");

    keydown(document.activeElement!, "PageDown"); // +1 month back
    expect(title(popup)).toBe("July 2026");
    expect(focusedDate()).toBe("2026-07-15");

    keydown(document.activeElement!, "PageDown"); // +1 month
    expect(title(popup)).toBe("August 2026");
    expect(focusedDate()).toBe("2026-08-15");
  });

  it("ArrowLeft at the min boundary lands on the first selectable day (skipDisabled)", () => {
    const wrapper = mountDp({
      value: "2026-07-11",
      "data-vd-datepicker-min": "2026-07-10",
      "data-vd-datepicker-max": "2026-07-20",
    });
    fireFocus(getInput(wrapper));

    keydown(document.activeElement!, "ArrowLeft"); // 07-11 -> 07-10 (min)
    const landed = document.activeElement as HTMLElement;
    expect(landed.getAttribute("data-vd-date")).toBe("2026-07-10");
    expect(landed.getAttribute("aria-disabled")).not.toBe("true");
  });

  it("selects the focused day on Enter within the grid", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    const input = getInput(wrapper);
    let detail: SelectDetail | null = null;
    input.addEventListener("datepicker:select", (e: Event) => {
      detail = (e as CustomEvent<SelectDetail>).detail;
    });
    fireFocus(input);
    const popup = getPopup();
    const focused = popup.querySelector<HTMLElement>(
      '[data-vd-date="2026-07-15"]',
    )!;

    keydown(focused, "Enter");
    expect(input.value).toBe("2026-07-15");
    expect(isOpen(popup)).toBe(false);
    expect((detail as unknown as SelectDetail).formatted).toBe("2026-07-15");
  });

  it("closes on Escape from the document keydown handler", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    const input = getInput(wrapper);
    fireFocus(input);
    const popup = getPopup();
    expect(isOpen(popup)).toBe(true);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(isOpen(popup)).toBe(false);
    expect(input.getAttribute("aria-expanded")).toBe("false");
  });

  it("ignores an outside click within the post-open ignore window", () => {
    const nowSpy = vi.spyOn(Date, "now").mockReturnValue(1000);
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();
    expect(isOpen(popup)).toBe(true);

    // Still within 100ms of open -> outside click ignored.
    clickEl(document.body);
    expect(isOpen(popup)).toBe(true);
    nowSpy.mockRestore();
  });

  it("closes on an outside click once the ignore window has elapsed", () => {
    const nowSpy = vi.spyOn(Date, "now").mockReturnValue(1000);
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();
    expect(isOpen(popup)).toBe(true);

    nowSpy.mockReturnValue(2000); // past ignoreOutsideUntil (1100)
    clickEl(document.body);
    expect(isOpen(popup)).toBe(false);
    nowSpy.mockRestore();
  });

  it("keeps the popup open when clicking inside it", () => {
    const nowSpy = vi.spyOn(Date, "now").mockReturnValue(1000);
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();

    nowSpy.mockReturnValue(2000);
    clickEl(popup); // target inside popup -> not an outside click
    expect(isOpen(popup)).toBe(true);
    nowSpy.mockRestore();
  });

  it("removes the popup and detaches listeners on unmount", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    const input = getInput(wrapper);
    expect(document.body.querySelectorAll(".vd-datepicker-popup")).toHaveLength(
      1,
    );

    wrapper.unmount();
    active = null;

    expect(document.body.querySelectorAll(".vd-datepicker-popup")).toHaveLength(
      0,
    );
    // Focus handler was removed: no new popup appears.
    fireFocus(input);
    expect(document.body.querySelectorAll(".vd-datepicker-popup")).toHaveLength(
      0,
    );
  });

  it("keeps the popup calendar-sized instead of stretching to a wide input", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    const input = getInput(wrapper);
    vi.spyOn(input, "getBoundingClientRect").mockReturnValue({
      top: 100,
      bottom: 140,
      left: 200,
      right: 800,
      width: 600,
      height: 40,
      x: 200,
      y: 100,
      toJSON: () => ({}),
    });

    fireFocus(input);
    const popup = getPopup();
    expect(popup.style.minWidth).toBe("");
    expect(popup.style.left).toBe("200px");
  });

  it("aligns weekday headers and day rows on 7 equal --vd-dp-cell-size tracks", () => {
    const css = readFileSync(
      resolve(repoRoot, "css/components/datepicker.css"),
      "utf8",
    );
    expect(css).toContain("--vd-dp-popup-min-width:");
    expect(css).toContain(
      "min-width: max(17rem, var(--vd-dp-popup-min-width))",
    );
    expect(css).toMatch(
      /\.vd-datepicker-weekdays\s*\{[^}]*grid-template-columns:\s*repeat\(7,\s*var\(--vd-dp-cell-size\)\)/,
    );
    expect(css).toMatch(
      /\.vd-datepicker-days,\s*\.vd-datepicker-row\s*\{[^}]*grid-template-columns:\s*repeat\(7,\s*var\(--vd-dp-cell-size\)\)/,
    );
  });
});

describe("useDatepicker — 5-control header, range, inline, footer, trigger icon", () => {
  const pad = (n: number): string => String(n).padStart(2, "0");
  const ymd = (d: Date): string =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  const mountInlineDiv = (): VueWrapper => {
    const Comp = defineComponent({
      setup() {
        const root = ref<HTMLElement | null>(null);
        useDatepicker(root);
        return () =>
          h("div", { ref: root }, [
            h("div", { "data-vd-datepicker-inline": "" }),
          ]);
      },
    });
    const wrapper = mount(Comp, { attachTo: document.body });
    active = wrapper;
    return wrapper;
  };

  it("renders the 5-control header: « ‹ [title-button] › » with icon SVGs", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();

    expect(popup.querySelectorAll(".vd-datepicker-nav-group")).toHaveLength(2);
    const prevYear = popup.querySelector(".vd-datepicker-prev-year");
    const prev = popup.querySelector(".vd-datepicker-prev");
    const title = popup.querySelector(".vd-datepicker-title");
    const next = popup.querySelector(".vd-datepicker-next");
    const nextYear = popup.querySelector(".vd-datepicker-next-year");
    for (const el of [prevYear, prev, next, nextYear]) {
      expect(el).not.toBeNull();
      expect((el as HTMLElement).tagName).toBe("BUTTON");
      expect(
        (el as HTMLElement).querySelector("svg.vd-icon.vd-icon-svg"),
      ).not.toBeNull();
    }
    // Title is a real <button> so keyboard users can Tab + Enter to drill up.
    expect(title?.tagName).toBe("BUTTON");
    expect(title?.getAttribute("aria-label")).toBe(
      "July 2026, Switch to month view",
    );
    expect(prev?.getAttribute("aria-label")).toBe("Previous month");
    expect(next?.getAttribute("aria-label")).toBe("Next month");
    expect(prevYear?.getAttribute("aria-label")).toBe("Previous year");
    expect(nextYear?.getAttribute("aria-label")).toBe("Next year");
  });

  it("steps years with « » in days view, years/decades in months view, decades/centuries in years view", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    const popup = getPopup();
    const title = () =>
      popup.querySelector(".vd-datepicker-title")?.textContent;

    clickEl(popup.querySelector(".vd-datepicker-next-year")!);
    expect(title()).toBe("July 2027");
    clickEl(popup.querySelector(".vd-datepicker-prev-year")!);
    expect(title()).toBe("July 2026");

    clickEl(popup.querySelector(".vd-datepicker-title")!); // -> months
    expect(title()).toBe("2026");
    expect(
      popup.querySelector(".vd-datepicker-title")?.getAttribute("aria-label"),
    ).toBe("2026, Switch to year view");
    clickEl(popup.querySelector(".vd-datepicker-next")!); // +1 year
    expect(title()).toBe("2027");
    clickEl(popup.querySelector(".vd-datepicker-next-year")!); // +10 years
    expect(title()).toBe("2037");

    clickEl(popup.querySelector(".vd-datepicker-title")!); // -> years
    expect(title()).toBe("2030 - 2039");
    expect(
      popup.querySelector(".vd-datepicker-title")?.getAttribute("aria-label"),
    ).toBe("2030 - 2039, Return to day view");
    clickEl(popup.querySelector(".vd-datepicker-prev")!); // -10 years
    expect(title()).toBe("2020 - 2029");
    clickEl(popup.querySelector(".vd-datepicker-prev-year")!); // -100 years
    expect(title()).toBe("1920 - 1929");
    clickEl(popup.querySelector(".vd-datepicker-title")!); // -> back to days
    expect(popup.querySelector(".vd-datepicker-grid")).not.toBeNull();
    expect(title()).toBe("July 1927");
  });

  it("disables nav buttons that would land completely outside min/max", () => {
    const wrapper = mountDp({
      value: "2026-07-15",
      "data-vd-datepicker-min": "2026-07-10",
      "data-vd-datepicker-max": "2026-07-20",
    });
    fireFocus(getInput(wrapper));
    const popup = getPopup();
    expect(
      (popup.querySelector(".vd-datepicker-prev") as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      (popup.querySelector(".vd-datepicker-next") as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      (popup.querySelector(".vd-datepicker-prev-year") as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      (popup.querySelector(".vd-datepicker-next-year") as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it("keeps month nav enabled but year nav disabled when only the year is out of range", () => {
    const wrapper = mountDp({
      value: "2026-07-15",
      "data-vd-datepicker-min": "2026-01-01",
      "data-vd-datepicker-max": "2026-12-31",
    });
    fireFocus(getInput(wrapper));
    const popup = getPopup();
    expect(
      (popup.querySelector(".vd-datepicker-prev") as HTMLButtonElement)
        .disabled,
    ).toBe(false);
    expect(
      (popup.querySelector(".vd-datepicker-next") as HTMLButtonElement)
        .disabled,
    ).toBe(false);
    expect(
      (popup.querySelector(".vd-datepicker-prev-year") as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      (popup.querySelector(".vd-datepicker-next-year") as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it("wraps the input in .vd-datepicker-input-wrap with a calendar trigger icon and toggles popup.hidden", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    const input = getInput(wrapper);

    const wrap = input.closest(".vd-datepicker-input-wrap");
    expect(wrap).not.toBeNull();
    expect(
      wrap?.querySelector(".vd-datepicker-trigger-icon svg.vd-icon"),
    ).not.toBeNull();

    const popup = getPopup();
    expect(popup.hidden).toBe(true);
    fireFocus(input);
    expect(popup.hidden).toBe(false);
    expect(popup.classList.contains("is-open")).toBe(true);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(popup.hidden).toBe(true);
    expect(popup.classList.contains("is-open")).toBe(false);
  });

  it("range mode: first click sets start, hover previews in-range, second click emits { start, end, formatted }", () => {
    const wrapper = mountDp({
      value: "2026-07-15",
      "data-vd-datepicker-range": "",
    });
    const input = getInput(wrapper);
    const selects: unknown[] = [];
    input.addEventListener("datepicker:select", (e) => {
      selects.push((e as CustomEvent).detail);
    });
    fireFocus(input);
    const popup = getPopup();

    const day10 = popup.querySelector<HTMLElement>(
      '[data-vd-date="2026-07-10"]',
    )!;
    clickEl(day10);
    expect(isOpen(popup)).toBe(true); // stays open after first click
    const startBtn = popup.querySelector<HTMLElement>(
      '[data-vd-date="2026-07-10"]',
    )!;
    expect(startBtn.classList.contains("is-range-start")).toBe(true);

    // Hover previews the in-range span.
    const day18 = popup.querySelector<HTMLElement>(
      '[data-vd-date="2026-07-18"]',
    )!;
    day18.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    expect(
      popup
        .querySelector<HTMLElement>('[data-vd-date="2026-07-14"]')!
        .classList.contains("is-in-range"),
    ).toBe(true);

    clickEl(popup.querySelector<HTMLElement>('[data-vd-date="2026-07-18"]')!);
    expect(isOpen(popup)).toBe(false);
    expect(input.value).toBe("2026-07-10 – 2026-07-18");
    expect(selects).toHaveLength(1);
    const detail = selects[0] as {
      start: Date;
      end: Date;
      formatted: string;
    };
    expect(detail.formatted).toBe("2026-07-10 – 2026-07-18");
    expect(ymd(detail.start)).toBe("2026-07-10");
    expect(ymd(detail.end)).toBe("2026-07-18");
  });

  it("range mode: second click before the start auto-swaps start/end", () => {
    const wrapper = mountDp({
      value: "2026-07-15",
      "data-vd-datepicker-range": "",
    });
    const input = getInput(wrapper);
    let detail: { start: Date; end: Date; formatted: string } | null = null;
    input.addEventListener("datepicker:select", (e) => {
      detail = (e as CustomEvent).detail;
    });
    fireFocus(input);
    const popup = getPopup();
    clickEl(popup.querySelector<HTMLElement>('[data-vd-date="2026-07-20"]')!);
    clickEl(popup.querySelector<HTMLElement>('[data-vd-date="2026-07-12"]')!);
    expect(input.value).toBe("2026-07-12 – 2026-07-20");
    const d = detail as unknown as { start: Date; end: Date };
    expect(ymd(d.start)).toBe("2026-07-12");
    expect(ymd(d.end)).toBe("2026-07-20");
  });

  it("footer (opt-in): Today selects today, Clear empties the input and fires datepicker:clear", () => {
    const wrapper = mountDp({
      value: "2026-07-15",
      "data-vd-datepicker-footer": "true",
    });
    const input = getInput(wrapper);
    let cleared = 0;
    input.addEventListener("datepicker:clear", () => {
      cleared++;
    });
    fireFocus(input);
    const popup = getPopup();

    const footer = popup.querySelector(".vd-datepicker-footer");
    expect(footer).not.toBeNull();
    const todayBtn = popup.querySelector<HTMLElement>(
      ".vd-datepicker-today-btn",
    )!;
    const clearBtn = popup.querySelector<HTMLElement>(
      ".vd-datepicker-clear-btn",
    )!;
    expect(todayBtn.textContent).toBe("Today");
    expect(clearBtn.textContent).toBe("Clear");

    clickEl(todayBtn);
    expect(input.value).toBe(ymd(new Date()));
    expect(isOpen(popup)).toBe(false);

    fireFocus(input);
    clickEl(popup.querySelector<HTMLElement>(".vd-datepicker-clear-btn")!);
    expect(input.value).toBe("");
    expect(cleared).toBe(1);
    expect(isOpen(getPopup())).toBe(true); // clear keeps the popup open
  });

  it("no footer unless data-vd-datepicker-footer='true'", () => {
    const wrapper = mountDp({ value: "2026-07-15" });
    fireFocus(getInput(wrapper));
    expect(getPopup().querySelector(".vd-datepicker-footer")).toBeNull();
  });

  it("inline input: popup renders inside the wrapper, always open, no trigger icon", () => {
    const wrapper = mountDp({
      value: "2026-07-15",
      "data-vd-datepicker-inline": "",
    });
    const input = getInput(wrapper);
    const popup = getPopup();

    expect(popup.classList.contains("vd-datepicker-inline")).toBe(true);
    expect(popup.classList.contains("is-open")).toBe(true);
    expect(popup.hidden).toBe(false);
    expect(popup.parentElement?.classList.contains("vd-suggest-wrapper")).toBe(
      true,
    );
    // Rendered without any focus interaction.
    expect(popup.querySelector(".vd-datepicker-grid")).not.toBeNull();
    expect(popup.querySelector(".vd-datepicker-title")?.textContent).toBe(
      "July 2026",
    );
    // No trigger icon for inline containers.
    expect(input.closest(".vd-datepicker-input-wrap")).toBeNull();
    // Outside click does not close an inline calendar.
    clickEl(document.body);
    expect(popup.classList.contains("is-open")).toBe(true);
  });

  it("inline div container: renders the calendar into the div and emits datepicker:select on it", () => {
    const wrapper = mountInlineDiv();
    const host = wrapper.get("div[data-vd-datepicker-inline]").element;
    const popup = host.querySelector(".vd-datepicker-popup");
    expect(popup).not.toBeNull();
    expect(popup?.classList.contains("vd-datepicker-inline")).toBe(true);
    expect(popup?.querySelector(".vd-datepicker-grid")).not.toBeNull();

    let detail: SelectDetail | null = null;
    host.addEventListener("datepicker:select", (e) => {
      detail = (e as CustomEvent<SelectDetail>).detail;
    });
    const today = new Date();
    const key = ymd(today);
    const day = popup?.querySelector<HTMLElement>(
      '[data-vd-date="' + key + '"]',
    );
    expect(day).not.toBeNull();
    clickEl(day!);
    const d = detail as unknown as SelectDetail;
    expect(d.formatted).toBe(key);
    expect(d.date.getFullYear()).toBe(today.getFullYear());
  });
});
