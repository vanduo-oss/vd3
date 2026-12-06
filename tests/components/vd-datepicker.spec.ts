import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { nextTick } from "vue";
import VdDatepicker from "../../src/components/VdDatepicker.vue";
import type { DateRangeValue } from "../../src/components/VdDatepicker.vue";

const MONTHS = [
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

const pad = (n: number): string => String(n).padStart(2, "0");
const ymd = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

let active: VueWrapper | null = null;

// Mount + flush the SSR-guarded Teleport (ready flips in onMounted).
const factory = async (
  props: Record<string, unknown> = {},
): Promise<VueWrapper> => {
  const wrapper = mount(VdDatepicker, {
    props: { modelValue: "", ...props },
    attachTo: document.body,
  });
  active = wrapper;
  await nextTick();
  return wrapper;
};

const popup = (): HTMLElement => {
  const el = document.body.querySelector<HTMLElement>(".vd-datepicker-popup");
  if (!el) throw new Error("popup not found");
  return el;
};

const click = async (el: Element): Promise<void> => {
  el.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true }),
  );
  await nextTick();
};

const keydown = async (el: Element, key: string): Promise<void> => {
  el.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
  );
  await nextTick();
  await nextTick();
};

const day = (key: string): HTMLElement => {
  const el = popup().querySelector<HTMLElement>(`[data-vd-date="${key}"]`);
  if (!el) throw new Error("day not found: " + key);
  return el;
};

const openPicker = async (wrapper: VueWrapper): Promise<void> => {
  await wrapper.get("input").trigger("focus");
  await nextTick();
  await nextTick();
};

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  if (active) {
    active.unmount();
    active = null;
  }
  document.body
    .querySelectorAll(".vd-datepicker-popup")
    .forEach((p) => p.remove());
  vi.restoreAllMocks();
});

describe("VdDatepicker", () => {
  it("renders label, input with calendar trigger icon, and a hidden popup teleported to body", async () => {
    const wrapper = await factory({
      id: "bd",
      label: "Birth date",
      placeholder: "Pick a date",
    });

    const label = wrapper.get("label.vd-form-label");
    expect(label.attributes("for")).toBe("bd");
    expect(label.text()).toBe("Birth date");

    const wrap = wrapper.get(".vd-datepicker-input-wrap");
    const input = wrap.get("input");
    expect(input.classes()).toContain("vd-input");
    expect(input.attributes("id")).toBe("bd");
    expect(input.attributes("role")).toBe("combobox");
    expect(input.attributes("aria-haspopup")).toBe("dialog");
    expect(input.attributes("aria-expanded")).toBe("false");
    expect(input.attributes("readonly")).toBeDefined();
    expect(input.attributes("placeholder")).toBe("Pick a date");
    expect(wrap.find(".vd-datepicker-trigger-icon svg.vd-icon").exists()).toBe(
      true,
    );

    const pop = popup();
    expect(pop.getAttribute("role")).toBe("dialog");
    expect(pop.hidden).toBe(true);
    expect(pop.classList.contains("is-open")).toBe(false);
    expect(pop.parentElement).toBe(document.body);
    expect(input.attributes("aria-controls")).toBe(pop.id);
  });

  it("opens on focus with the current month grid and flips hidden/is-open", async () => {
    const wrapper = await factory({});
    await openPicker(wrapper);

    const pop = popup();
    expect(pop.classList.contains("is-open")).toBe(true);
    expect(pop.hidden).toBe(false);
    expect(wrapper.get("input").attributes("aria-expanded")).toBe("true");

    const now = new Date();
    expect(pop.querySelector(".vd-datepicker-title")?.textContent).toBe(
      `${MONTHS[now.getMonth()]} ${now.getFullYear()}`,
    );
    expect(pop.querySelector(".vd-datepicker-grid")).not.toBeNull();
    expect(pop.querySelectorAll('[role="columnheader"]')).toHaveLength(7);
    const dayCount = pop.querySelectorAll(".vd-datepicker-day").length;
    expect(dayCount % 7).toBe(0);
    expect(dayCount).toBeGreaterThanOrEqual(28);
  });

  it("selects a day: emits update:modelValue + select { date, formatted } and closes", async () => {
    const wrapper = await factory({ modelValue: "2026-07-15" });
    await openPicker(wrapper);

    await click(day("2026-07-20"));

    const updates = wrapper.emitted("update:modelValue");
    expect(updates).toEqual([["2026-07-20"]]);
    const selects = wrapper.emitted("select");
    expect(selects).toHaveLength(1);
    const payload = selects![0]![0] as { date: Date; formatted: string };
    expect(payload.formatted).toBe("2026-07-20");
    expect(ymd(payload.date)).toBe("2026-07-20");

    const pop = popup();
    expect(pop.classList.contains("is-open")).toBe(false);
    expect(pop.hidden).toBe(true);

    await wrapper.setProps({ modelValue: "2026-07-20" });
    expect((wrapper.get("input").element as HTMLInputElement).value).toBe(
      "2026-07-20",
    );
  });

  it("renders the 5-control header and drills days -> months -> years -> days via the title button", async () => {
    const wrapper = await factory({ modelValue: "2026-07-15" });
    await openPicker(wrapper);
    const pop = popup();
    const title = (): string | undefined =>
      pop.querySelector(".vd-datepicker-title")?.textContent ?? undefined;

    expect(pop.querySelectorAll(".vd-datepicker-nav-group")).toHaveLength(2);
    const titleEl = pop.querySelector(".vd-datepicker-title")!;
    expect(titleEl.tagName).toBe("BUTTON");
    expect(titleEl.getAttribute("aria-label")).toBe(
      "July 2026, Switch to month view",
    );
    for (const sel of [
      ".vd-datepicker-prev-year",
      ".vd-datepicker-prev",
      ".vd-datepicker-next",
      ".vd-datepicker-next-year",
    ]) {
      const btn = pop.querySelector(sel)!;
      expect(btn.tagName).toBe("BUTTON");
      expect(btn.querySelector("svg.vd-icon")).not.toBeNull();
    }

    await click(pop.querySelector(".vd-datepicker-next")!);
    expect(title()).toBe("August 2026");
    await click(pop.querySelector(".vd-datepicker-next-year")!);
    expect(title()).toBe("August 2027");
    await click(pop.querySelector(".vd-datepicker-prev-year")!);
    expect(title()).toBe("August 2026");
    await click(pop.querySelector(".vd-datepicker-prev")!);
    expect(title()).toBe("July 2026");

    await click(pop.querySelector(".vd-datepicker-title")!); // -> months
    expect(title()).toBe("2026");
    expect(pop.querySelectorAll(".vd-datepicker-month-btn")).toHaveLength(12);
    await click(pop.querySelectorAll(".vd-datepicker-month-btn")[2]!); // March
    expect(title()).toBe("March 2026");
    expect(pop.querySelector(".vd-datepicker-grid")).not.toBeNull();

    await click(pop.querySelector(".vd-datepicker-title")!); // -> months
    await click(pop.querySelector(".vd-datepicker-title")!); // -> years
    expect(title()).toBe("2020 - 2029");
    expect(pop.querySelectorAll(".vd-datepicker-year-btn")).toHaveLength(12);
    await click(pop.querySelector(".vd-datepicker-title")!); // -> days
    expect(pop.querySelector(".vd-datepicker-grid")).not.toBeNull();
  });

  it("disables nav buttons and days outside min/max", async () => {
    const wrapper = await factory({
      modelValue: "2026-07-15",
      min: "2026-07-10",
      max: "2026-07-20",
    });
    await openPicker(wrapper);
    const pop = popup();

    for (const sel of [
      ".vd-datepicker-prev",
      ".vd-datepicker-next",
      ".vd-datepicker-prev-year",
      ".vd-datepicker-next-year",
    ]) {
      expect((pop.querySelector(sel) as HTMLButtonElement).disabled).toBe(true);
    }
    const below = day("2026-07-05");
    expect(below.classList.contains("is-disabled")).toBe(true);
    expect(below.getAttribute("aria-disabled")).toBe("true");
    expect(day("2026-07-15").classList.contains("is-disabled")).toBe(false);
  });

  it("range mode: two clicks emit { start, end } model + select payload with swap", async () => {
    const wrapper = await factory({
      range: true,
      modelValue: { start: "2026-07-15", end: "2026-07-15" } as DateRangeValue,
    });
    await openPicker(wrapper);

    await click(day("2026-07-20"));
    expect(popup().classList.contains("is-open")).toBe(true); // still picking
    expect(day("2026-07-20").classList.contains("is-range-start")).toBe(true);

    await click(day("2026-07-12")); // before start -> swap

    const updates = wrapper.emitted("update:modelValue");
    expect(updates).toEqual([[{ start: "2026-07-12", end: "2026-07-20" }]]);
    const selects = wrapper.emitted("select");
    const payload = selects![0]![0] as {
      start: Date;
      end: Date;
      formatted: string;
    };
    expect(payload.formatted).toBe("2026-07-12 – 2026-07-20");
    expect(ymd(payload.start)).toBe("2026-07-12");
    expect(ymd(payload.end)).toBe("2026-07-20");
    expect(popup().classList.contains("is-open")).toBe(false);
  });

  it("inline mode renders the calendar in place without an input or trigger icon", async () => {
    const wrapper = await factory({ inline: true, modelValue: "2026-07-15" });

    expect(wrapper.find(".vd-datepicker-input-wrap").exists()).toBe(false);
    const pop = wrapper.get(".vd-datepicker-popup");
    expect(pop.classes()).toContain("vd-datepicker-inline");
    expect(pop.classes()).toContain("is-open");
    expect((pop.element as HTMLElement).hidden).toBe(false);
    expect(pop.element.parentElement).not.toBe(document.body);
    expect(pop.find(".vd-datepicker-grid").exists()).toBe(true);
    expect(pop.find(".vd-datepicker-title").text()).toBe("July 2026");

    await click(day("2026-07-22"));
    expect(wrapper.emitted("update:modelValue")).toEqual([["2026-07-22"]]);
    // Inline stays open after selection.
    expect(popup().classList.contains("is-open")).toBe(true);
  });

  it("footer: Today selects today, Clear emits an empty value; showFooter=false hides it", async () => {
    const wrapper = await factory({ modelValue: "2026-07-15" });
    await openPicker(wrapper);

    const pop = popup();
    const footer = pop.querySelector(".vd-datepicker-footer");
    expect(footer).not.toBeNull();
    await click(pop.querySelector<HTMLElement>(".vd-datepicker-clear-btn")!);
    expect(wrapper.emitted("update:modelValue")).toEqual([[""]]);

    await openPicker(wrapper);
    await click(
      popup().querySelector<HTMLElement>(".vd-datepicker-today-btn")!,
    );
    expect(wrapper.emitted("update:modelValue")![1]).toEqual([ymd(new Date())]);

    wrapper.unmount();
    const wrapper2 = await factory({
      modelValue: "2026-07-15",
      showFooter: false,
    });
    await openPicker(wrapper2);
    expect(popup().querySelector(".vd-datepicker-footer")).toBeNull();
  });

  it("clearable input button clears the value; hidden when clearable=false", async () => {
    const wrapper = await factory({ modelValue: "2026-07-15", id: "d1" });
    const clearBtn = wrapper.get(".vd-datepicker-input-clear");
    expect(clearBtn.attributes("aria-label")).toBe("Clear date");
    await clearBtn.trigger("click");
    expect(wrapper.emitted("update:modelValue")).toEqual([[""]]);

    wrapper.unmount();
    const wrapper2 = await factory({
      modelValue: "2026-07-15",
      clearable: false,
    });
    expect(wrapper2.find(".vd-datepicker-input-clear").exists()).toBe(false);
  });

  it("keyboard: arrows move grid focus, Enter selects, Escape closes without reopening", async () => {
    const wrapper = await factory({ modelValue: "2026-07-15" });
    await openPicker(wrapper);

    expect(
      (document.activeElement as HTMLElement).getAttribute("data-vd-date"),
    ).toBe("2026-07-15");
    await keydown(document.activeElement!, "ArrowRight");
    expect(
      (document.activeElement as HTMLElement).getAttribute("data-vd-date"),
    ).toBe("2026-07-16");

    await keydown(document.activeElement!, "Enter");
    expect(wrapper.emitted("select")![0]![0]).toMatchObject({
      formatted: "2026-07-16",
    });
    expect(popup().classList.contains("is-open")).toBe(false);

    await openPicker(wrapper);
    expect(popup().classList.contains("is-open")).toBe(true);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();
    expect(popup().classList.contains("is-open")).toBe(false);
    expect(popup().hidden).toBe(true);
    // The programmatic refocus after Escape must not reopen the popup.
    await nextTick();
    expect(popup().classList.contains("is-open")).toBe(false);
  });

  it("closes on an outside click", async () => {
    const wrapper = await factory({ modelValue: "2026-07-15" });
    await openPicker(wrapper);
    expect(popup().classList.contains("is-open")).toBe(true);

    await click(document.body);
    expect(popup().classList.contains("is-open")).toBe(false);
    expect(popup().hidden).toBe(true);
  });

  it("disabled prop blocks opening", async () => {
    const wrapper = await factory({ modelValue: "2026-07-15", disabled: true });
    const input = wrapper.get("input");
    expect(input.attributes("disabled")).toBeDefined();
    await input.trigger("focus");
    await nextTick();
    expect(popup().classList.contains("is-open")).toBe(false);
  });
});
