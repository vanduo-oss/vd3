import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { nextTick } from "vue";
import VdTimepicker from "../../src/components/VdTimepicker.vue";
import {
  formatTimeSlot,
  snapMinutesToStep,
} from "../../src/composables/useTimepicker";

let active: VueWrapper | null = null;

// Mount + flush the SSR-guarded Teleport (ready flips in onMounted).
const factory = async (
  props: Record<string, unknown> = {},
): Promise<VueWrapper> => {
  const wrapper = mount(VdTimepicker, {
    props: { modelValue: "", ...props },
    attachTo: document.body,
  });
  active = wrapper;
  await nextTick();
  return wrapper;
};

const popup = (): HTMLElement => {
  const el = document.body.querySelector<HTMLElement>(".vd-timepicker-popup");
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
};

const cellIn = (colIndex: number, label: string): HTMLElement => {
  const col = popup().querySelectorAll(".vd-timepicker-col")[colIndex];
  if (!col) throw new Error("column not found: " + colIndex);
  const cell = Array.from(
    col.querySelectorAll<HTMLElement>(".vd-timepicker-cell"),
  ).find((c) => c.textContent === label);
  if (!cell) throw new Error("cell not found: " + label);
  return cell;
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
    .querySelectorAll(".vd-timepicker-popup")
    .forEach((p) => p.remove());
  vi.restoreAllMocks();
});

describe("VdTimepicker", () => {
  it("renders label, input with clock trigger icon, and a hidden popup teleported to body", async () => {
    const wrapper = await factory({
      id: "t1",
      label: "Meeting time",
      placeholder: "Select time",
    });

    const label = wrapper.get("label.vd-form-label");
    expect(label.attributes("for")).toBe("t1");
    expect(label.text()).toBe("Meeting time");

    const wrap = wrapper.get(".vd-timepicker-input-wrap");
    const input = wrap.get("input");
    expect(input.classes()).toContain("vd-input");
    expect(input.attributes("role")).toBe("combobox");
    expect(input.attributes("aria-haspopup")).toBe("dialog"); // columns is the default mode
    expect(input.attributes("aria-expanded")).toBe("false");
    expect(input.attributes("readonly")).toBeDefined();
    expect(input.attributes("placeholder")).toBe("Select time");
    expect(wrap.find(".vd-timepicker-trigger-icon svg.vd-icon").exists()).toBe(
      true,
    );

    const pop = popup();
    expect(pop.hidden).toBe(true);
    expect(pop.classList.contains("is-open")).toBe(false);
    expect(pop.parentElement).toBe(document.body);
    expect(input.attributes("aria-controls")).toBe(pop.id);
  });

  it("columns mode (default, 12h, step 5): opens on focus with Hr/Min/Period columns", async () => {
    const wrapper = await factory({ modelValue: "9:30 AM" });
    await openPicker(wrapper);

    const pop = popup();
    expect(pop.classList.contains("is-open")).toBe(true);
    expect(pop.hidden).toBe(false);
    expect(pop.getAttribute("role")).toBe("dialog");

    const headers = Array.from(
      pop.querySelectorAll<HTMLElement>(".vd-timepicker-col-header"),
    ).map((h) => h.textContent);
    expect(headers).toEqual(["Hr", "Min", "Period"]);
    const cols = pop.querySelectorAll(".vd-timepicker-col");
    expect(cols).toHaveLength(3);
    expect(cols[0]!.querySelectorAll(".vd-timepicker-cell")).toHaveLength(12);
    expect(cols[1]!.querySelectorAll(".vd-timepicker-cell")).toHaveLength(12);
    expect(cols[2]!.querySelectorAll(".vd-timepicker-cell")).toHaveLength(2);
    // Pre-filled value marks the matching cells selected.
    const selected = Array.from(
      pop.querySelectorAll<HTMLElement>(".vd-timepicker-cell.is-selected"),
    ).map((c) => c.textContent);
    expect(selected).toEqual(["09", "30", "AM"]);
  });

  it("columns: clicking cells emits update:modelValue + select { time, hours, minutes } and stays open", async () => {
    const wrapper = await factory({});
    await openPicker(wrapper);

    await click(cellIn(0, "07")); // hour
    await click(cellIn(1, "30")); // minute
    await click(cellIn(2, "PM")); // period

    const updates = wrapper.emitted("update:modelValue");
    expect(updates![updates!.length - 1]).toEqual(["7:30 PM"]);
    const selects = wrapper.emitted("select");
    expect(selects![selects!.length - 1]![0]).toEqual({
      time: "7:30 PM",
      hours: 19,
      minutes: 30,
    });
    // Columns mode stays open for multi-column adjustment.
    expect(popup().classList.contains("is-open")).toBe(true);
  });

  it("columns 24h: two columns, 24h value emission", async () => {
    const wrapper = await factory({ format: "24h", modelValue: "" });
    await openPicker(wrapper);

    const headers = Array.from(
      popup().querySelectorAll<HTMLElement>(".vd-timepicker-col-header"),
    ).map((h) => h.textContent);
    expect(headers).toEqual(["Hr", "Min"]);
    expect(
      popup()
        .querySelectorAll(".vd-timepicker-col")[0]!
        .querySelectorAll(".vd-timepicker-cell"),
    ).toHaveLength(24);

    await click(cellIn(0, "09"));
    await click(cellIn(1, "05"));
    const selects = wrapper.emitted("select");
    expect(selects![selects!.length - 1]![0]).toEqual({
      time: "09:05",
      hours: 9,
      minutes: 5,
    });
    expect(wrapper.emitted("update:modelValue")!.at(-1)).toEqual(["09:05"]);
  });

  it("list mode: scrollable single-column listbox of step slots; click selects and closes", async () => {
    const wrapper = await factory({ mode: "list" });
    await openPicker(wrapper);

    const pop = popup();
    expect(pop.getAttribute("role")).toBe("listbox");
    expect(wrapper.get("input").attributes("aria-haspopup")).toBe("listbox");
    const list = pop.querySelector(".vd-timepicker-list")!;
    expect(list).not.toBeNull();
    const items = list.querySelectorAll(".vd-timepicker-item");
    expect(items).toHaveLength(48); // 24h * 2 (30-min step)
    expect(items[0]!.textContent).toBe("12:00 AM");
    expect(items[0]!.getAttribute("role")).toBe("option");

    await click(items[26]!); // 1:00 PM
    expect(wrapper.emitted("update:modelValue")).toEqual([["1:00 PM"]]);
    const selects = wrapper.emitted("select");
    expect(selects![0]![0]).toEqual({ time: "1:00 PM", hours: 13, minutes: 0 });
    expect(popup().classList.contains("is-open")).toBe(false);
    expect(popup().hidden).toBe(true);
  });

  it("list mode honours the step prop (60 -> 24 slots)", async () => {
    const wrapper = await factory({ mode: "list", step: 60 });
    await openPicker(wrapper);
    expect(popup().querySelectorAll(".vd-timepicker-item")).toHaveLength(24);
  });

  it("list keyboard: ArrowDown opens, arrows move highlight, Enter selects", async () => {
    const wrapper = await factory({ mode: "list", format: "24h", step: 60 });
    const input = wrapper.get("input");
    await input.trigger("keydown", { key: "ArrowDown" });
    await nextTick();
    await nextTick();
    expect(popup().classList.contains("is-open")).toBe(true);

    await keydown(input.element, "ArrowDown");
    await keydown(input.element, "ArrowDown");
    const items = popup().querySelectorAll<HTMLElement>(".vd-timepicker-item");
    expect(items[1]!.classList.contains("is-highlighted")).toBe(true);
    expect(input.attributes("aria-activedescendant")).toBe(items[1]!.id);

    await keydown(input.element, "Enter");
    expect(wrapper.emitted("update:modelValue")).toEqual([["01:00"]]);
    expect(popup().classList.contains("is-open")).toBe(false);
  });

  it("footer: Now snaps to the nearest step and emits; Clear/Done clears or closes", async () => {
    const wrapper = await factory({ modelValue: "08:00" });
    await openPicker(wrapper);

    const pop = popup();
    const footer = pop.querySelector(".vd-timepicker-footer")!;
    expect(footer).not.toBeNull();
    await click(pop.querySelector<HTMLElement>(".vd-timepicker-now-btn")!);
    const now = new Date();
    const snapped = snapMinutesToStep(now.getHours(), now.getMinutes(), 5);
    const expected = formatTimeSlot(snapped.hours, snapped.minutes, false);
    expect(wrapper.emitted("update:modelValue")!.at(-1)).toEqual([expected]);

    await click(
      popup().querySelector<HTMLElement>(".vd-timepicker-clear-btn")!,
    );
    expect(wrapper.emitted("update:modelValue")!.at(-1)).toEqual([""]);

    wrapper.unmount();
    const wrapper2 = await factory({ modelValue: "08:00", showFooter: false });
    await openPicker(wrapper2);
    expect(popup().querySelector(".vd-timepicker-footer")).toBeNull();
  });

  it("inline mode renders the columns in place without an input", async () => {
    const wrapper = await factory({ inline: true, modelValue: "10:15 AM" });

    expect(wrapper.find(".vd-timepicker-input-wrap").exists()).toBe(false);
    const pop = wrapper.get(".vd-timepicker-popup");
    expect(pop.classes()).toContain("vd-timepicker-inline");
    expect(pop.classes()).toContain("is-open");
    expect((pop.element as HTMLElement).hidden).toBe(false);
    expect(pop.find(".vd-timepicker-columns").exists()).toBe(true);

    await click(cellIn(2, "PM"));
    expect(wrapper.emitted("update:modelValue")!.at(-1)).toEqual(["10:15 PM"]);
    expect(popup().classList.contains("is-open")).toBe(true);
  });

  it("clearable input button clears the value; Escape closes without reopening; outside click closes", async () => {
    const wrapper = await factory({ modelValue: "08:00" });
    const clearBtn = wrapper.get(".vd-timepicker-input-clear");
    expect(clearBtn.attributes("aria-label")).toBe("Clear time");
    await clearBtn.trigger("click");
    expect(wrapper.emitted("update:modelValue")).toEqual([[""]]);

    await openPicker(wrapper);
    expect(popup().classList.contains("is-open")).toBe(true);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();
    expect(popup().classList.contains("is-open")).toBe(false);
    expect(popup().hidden).toBe(true);
    await nextTick();
    expect(popup().classList.contains("is-open")).toBe(false);

    await openPicker(wrapper);
    await click(document.body);
    expect(popup().classList.contains("is-open")).toBe(false);
  });

  it("disabled prop blocks opening", async () => {
    const wrapper = await factory({ modelValue: "08:00", disabled: true });
    const input = wrapper.get("input");
    expect(input.attributes("disabled")).toBeDefined();
    await input.trigger("focus");
    await nextTick();
    expect(popup().classList.contains("is-open")).toBe(false);
  });
});
