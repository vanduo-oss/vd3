import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import {
  formatTimeSlot,
  snapMinutesToStep,
  useTimepicker,
} from "../../src/composables/useTimepicker";

const mounted: VueWrapper[] = [];

function mountHost(html: string): { wrapper: VueWrapper } {
  const Host = defineComponent({
    setup() {
      const root = ref<HTMLElement | null>(null);
      useTimepicker(root);
      return () => h("div", { ref: root, innerHTML: html });
    },
  });
  const wrapper = mount(Host, { attachTo: document.body });
  mounted.push(wrapper);
  return { wrapper };
}

const inputEl = (wrapper: VueWrapper): HTMLInputElement =>
  wrapper.get("input").element as HTMLInputElement;
const popupEl = (): HTMLElement =>
  document.querySelector<HTMLElement>(".vd-timepicker-popup")!;
const itemsOf = (): HTMLElement[] =>
  Array.from(popupEl().querySelectorAll<HTMLElement>(".vd-timepicker-item"));

const originalScrollIntoView = Element.prototype.scrollIntoView;

beforeEach(() => {
  // open() schedules positioning/scroll in rAF; run it synchronously so the
  // popup state is deterministic without real waiting.
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback): number => {
    cb(0);
    return 0;
  });
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  for (const w of mounted) {
    try {
      w.unmount();
    } catch {
      /* already unmounted */
    }
  }
  mounted.length = 0;
  vi.unstubAllGlobals();
  Element.prototype.scrollIntoView = originalScrollIntoView;
  document.querySelectorAll(".vd-timepicker-popup").forEach((n) => n.remove());
});

describe("useTimepicker", () => {
  it("wires input ARIA/readonly and appends a closed popup listbox to the body", () => {
    const { wrapper } = mountHost(`<input data-vd-timepicker />`);
    const input = inputEl(wrapper);

    expect(input.getAttribute("aria-haspopup")).toBe("listbox");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.getAttribute("autocomplete")).toBe("off");
    expect(input.readOnly).toBe(true);

    const popup = popupEl();
    expect(popup.parentElement).toBe(document.body);
    expect(popup.getAttribute("role")).toBe("listbox");
    expect(popup.classList.contains("is-open")).toBe(false);
  });

  it("opens on focus, renders every slot for the default 30-min 12h format", () => {
    const { wrapper } = mountHost(`<input data-vd-timepicker />`);
    const input = inputEl(wrapper);
    input.dispatchEvent(new Event("focus"));

    expect(popupEl().classList.contains("is-open")).toBe(true);
    expect(input.getAttribute("aria-expanded")).toBe("true");
    // 24 hours * (60 / 30) = 48 slots.
    const items = itemsOf();
    expect(items).toHaveLength(48);
    expect(items[0]!.textContent).toBe("12:00 AM"); // midnight, 12h
    expect(items[1]!.textContent).toBe("12:30 AM");
  });

  it("honours 24h format and a custom minute step", () => {
    const { wrapper } = mountHost(
      `<input data-vd-timepicker data-vd-timepicker-format="24h" data-vd-timepicker-step="60" />`,
    );
    inputEl(wrapper).dispatchEvent(new Event("focus"));

    const items = itemsOf();
    expect(items).toHaveLength(24); // one per hour
    expect(items[0]!.textContent).toBe("00:00");
    expect(items[13]!.textContent).toBe("13:00");
  });

  it("formats 12h afternoon slots with the PM period and 1-12 hour", () => {
    const { wrapper } = mountHost(
      `<input data-vd-timepicker data-vd-timepicker-step="60" />`,
    );
    inputEl(wrapper).dispatchEvent(new Event("focus"));
    // hour 13 -> "1:00 PM"
    expect(itemsOf()[13]!.textContent).toBe("1:00 PM");
  });

  it("selects a slot on click: sets value, marks selection, closes, fires events", () => {
    const { wrapper } = mountHost(
      `<input data-vd-timepicker data-vd-timepicker-format="24h" data-vd-timepicker-step="60" />`,
    );
    const input = inputEl(wrapper);
    const selects: Array<{ time: string; hours: number; minutes: number }> = [];
    let changed = 0;
    input.addEventListener("timepicker:select", (e) => {
      selects.push(
        (e as CustomEvent<{ time: string; hours: number; minutes: number }>)
          .detail,
      );
    });
    input.addEventListener("change", () => {
      changed += 1;
    });

    input.dispatchEvent(new Event("focus"));
    itemsOf()[9]!.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(input.value).toBe("09:00");
    expect(selects).toEqual([{ time: "09:00", hours: 9, minutes: 0 }]);
    expect(changed).toBe(1);
    expect(popupEl().classList.contains("is-open")).toBe(false);
    // The clicked slot stays the sole selection (close() only toggles is-open).
    const selected = popupEl().querySelectorAll(".is-selected");
    expect(selected).toHaveLength(1);
    expect(selected[0]!.textContent).toBe("09:00");
  });

  it("marks the pre-filled value as selected when the popup opens", () => {
    const { wrapper } = mountHost(
      `<input data-vd-timepicker data-vd-timepicker-format="24h" data-vd-timepicker-step="60" value="09:00" />`,
    );
    inputEl(wrapper).dispatchEvent(new Event("focus"));

    const selected = popupEl().querySelectorAll(".is-selected");
    expect(selected).toHaveLength(1);
    expect(selected[0]!.textContent).toBe("09:00");
    expect(selected[0]!.getAttribute("aria-selected")).toBe("true");
  });

  it("closes on an outside click but stays open for clicks on the input", () => {
    const { wrapper } = mountHost(`<input data-vd-timepicker />`);
    const input = inputEl(wrapper);
    input.dispatchEvent(new Event("focus"));
    expect(popupEl().classList.contains("is-open")).toBe(true);

    // Click on the input itself -> inside -> stays open.
    input.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(popupEl().classList.contains("is-open")).toBe(true);

    // Click elsewhere -> outside -> closes.
    document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(popupEl().classList.contains("is-open")).toBe(false);
  });

  it("keyboard: Arrow keys move a roving highlight and Enter selects the time", () => {
    const { wrapper } = mountHost(
      `<input data-vd-timepicker data-vd-timepicker-format="24h" data-vd-timepicker-step="60" />`,
    );
    const input = inputEl(wrapper);
    const selects: Array<{ time: string; hours: number; minutes: number }> = [];
    input.addEventListener("timepicker:select", (e) => {
      selects.push(
        (e as CustomEvent<{ time: string; hours: number; minutes: number }>)
          .detail,
      );
    });

    input.dispatchEvent(new Event("focus"));
    expect(popupEl().classList.contains("is-open")).toBe(true);
    // aria-controls points at the listbox popup.
    expect(input.getAttribute("aria-controls")).toBe(popupEl().id);

    const key = (k: string): void => {
      input.dispatchEvent(
        new KeyboardEvent("keydown", { key: k, bubbles: true }),
      );
    };

    key("ArrowDown"); // highlight index 0 -> "00:00"
    key("ArrowDown"); // highlight index 1 -> "01:00"
    const items = itemsOf();
    expect(items[1]!.classList.contains("is-highlighted")).toBe(true);
    expect(input.getAttribute("aria-activedescendant")).toBe(items[1]!.id);

    key("Enter");
    expect(input.value).toBe("01:00");
    expect(selects).toEqual([{ time: "01:00", hours: 1, minutes: 0 }]);
    expect(popupEl().classList.contains("is-open")).toBe(false);
    // Selection clears the roving-highlight bookkeeping.
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
  });

  it("closes on Escape", () => {
    const { wrapper } = mountHost(`<input data-vd-timepicker />`);
    inputEl(wrapper).dispatchEvent(new Event("focus"));
    expect(popupEl().classList.contains("is-open")).toBe(true);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(popupEl().classList.contains("is-open")).toBe(false);
  });

  it("removes the popup and all document/window listeners on unmount", () => {
    const docRemove = vi.spyOn(document, "removeEventListener");
    const winRemove = vi.spyOn(window, "removeEventListener");

    const { wrapper } = mountHost(`<input data-vd-timepicker />`);
    wrapper.unmount();

    expect(document.querySelector(".vd-timepicker-popup")).toBeNull();
    const docEvents = docRemove.mock.calls.map((c) => c[0]);
    const winEvents = winRemove.mock.calls.map((c) => c[0]);
    expect(docEvents).toContain("click");
    expect(docEvents).toContain("keydown");
    expect(winEvents).toContain("resize");
    expect(winEvents).toContain("scroll");

    docRemove.mockRestore();
    winRemove.mockRestore();
  });
});

describe("useTimepicker — columns mode, inline, footer, trigger icon", () => {
  const clickCell = (scope: ParentNode, label: string): void => {
    const cell = Array.from(
      scope.querySelectorAll<HTMLElement>(".vd-timepicker-cell"),
    ).find((c) => c.textContent === label);
    if (!cell) throw new Error("cell not found: " + label);
    cell.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  };
  const colHeaders = (popup: HTMLElement): string[] =>
    Array.from(
      popup.querySelectorAll<HTMLElement>(".vd-timepicker-col-header"),
    ).map((h) => h.textContent ?? "");

  it("columns mode (12h, default step 5): 3 columns Hr/Min/Period with cell pills", () => {
    const { wrapper } = mountHost(
      `<input data-vd-timepicker data-vd-timepicker-mode="columns" />`,
    );
    const input = inputEl(wrapper);
    expect(input.getAttribute("aria-haspopup")).toBe("dialog");
    input.dispatchEvent(new Event("focus"));

    const popup = popupEl();
    expect(popup.classList.contains("is-open")).toBe(true);
    expect(popup.getAttribute("role")).toBe("dialog");
    expect(colHeaders(popup)).toEqual(["Hr", "Min", "Period"]);
    const cols = popup.querySelectorAll(".vd-timepicker-col");
    expect(cols).toHaveLength(3);
    expect(cols[0]!.querySelectorAll(".vd-timepicker-cell")).toHaveLength(12); // 01..12
    expect(cols[1]!.querySelectorAll(".vd-timepicker-cell")).toHaveLength(12); // 00..55 step 5
    expect(cols[2]!.querySelectorAll(".vd-timepicker-cell")).toHaveLength(2); // AM/PM
    expect(
      cols[0]!.querySelector(".vd-timepicker-cell")?.getAttribute("role"),
    ).toBe("option");
  });

  it("columns mode: clicking hour/minute/period cells emits timepicker:select and stays open", () => {
    const { wrapper } = mountHost(
      `<input data-vd-timepicker data-vd-timepicker-mode="columns" />`,
    );
    const input = inputEl(wrapper);
    const selects: Array<{ time: string; hours: number; minutes: number }> = [];
    input.addEventListener("timepicker:select", (e) => {
      selects.push(
        (e as CustomEvent<{ time: string; hours: number; minutes: number }>)
          .detail,
      );
    });
    input.dispatchEvent(new Event("focus"));

    clickCell(popupEl(), "07"); // hour 7 AM (current period defaults to AM)
    clickCell(popupEl(), "30"); // minute
    clickCell(popupEl(), "PM"); // period

    expect(input.value).toBe("7:30 PM");
    expect(selects[selects.length - 1]).toEqual({
      time: "7:30 PM",
      hours: 19,
      minutes: 30,
    });
    // Columns mode keeps the popup open for multi-column adjustment.
    expect(popupEl().classList.contains("is-open")).toBe(true);
    const selected = Array.from(
      popupEl().querySelectorAll<HTMLElement>(
        ".vd-timepicker-cell.is-selected",
      ),
    ).map((c) => c.textContent);
    expect(selected).toEqual(["07", "30", "PM"]);
  });

  it("columns mode (24h, step 1): 2 columns with 24 hour and 60 minute cells", () => {
    const { wrapper } = mountHost(
      `<input data-vd-timepicker data-vd-timepicker-mode="columns" data-vd-timepicker-format="24h" data-vd-timepicker-step="1" />`,
    );
    inputEl(wrapper).dispatchEvent(new Event("focus"));

    const popup = popupEl();
    expect(colHeaders(popup)).toEqual(["Hr", "Min"]);
    const cols = popup.querySelectorAll(".vd-timepicker-col");
    expect(cols[0]!.querySelectorAll(".vd-timepicker-cell")).toHaveLength(24);
    expect(cols[1]!.querySelectorAll(".vd-timepicker-cell")).toHaveLength(60);

    clickCell(cols[0]!, "09"); // hour column
    clickCell(cols[1]!, "05"); // minute column
    expect(inputEl(wrapper).value).toBe("09:05");
  });

  it("wraps the input with a clock trigger icon and toggles popup.hidden; list items live in .vd-timepicker-list", () => {
    const { wrapper } = mountHost(`<input data-vd-timepicker />`);
    const input = inputEl(wrapper);

    const wrap = input.closest(".vd-timepicker-input-wrap");
    expect(wrap).not.toBeNull();
    expect(
      wrap?.querySelector(".vd-timepicker-trigger-icon svg.vd-icon"),
    ).not.toBeNull();

    const popup = popupEl();
    expect(popup.hidden).toBe(true);
    input.dispatchEvent(new Event("focus"));
    expect(popup.hidden).toBe(false);
    expect(popup.querySelector(".vd-timepicker-list")).not.toBeNull();
    expect(popup.querySelectorAll(".vd-timepicker-item")).toHaveLength(48);

    document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(popup.hidden).toBe(true);
    expect(popup.classList.contains("is-open")).toBe(false);
  });

  it("footer (opt-in): Now snaps to the nearest step and selects; Clear empties and fires timepicker:clear", () => {
    const { wrapper } = mountHost(
      `<input data-vd-timepicker data-vd-timepicker-footer="true" value="08:00" />`,
    );
    const input = inputEl(wrapper);
    let cleared = 0;
    input.addEventListener("timepicker:clear", () => {
      cleared++;
    });
    input.dispatchEvent(new Event("focus"));
    const popup = popupEl();

    const footer = popup.querySelector(".vd-timepicker-footer");
    expect(footer).not.toBeNull();
    const nowBtn = popup.querySelector<HTMLElement>(".vd-timepicker-now-btn")!;
    const clearBtn = popup.querySelector<HTMLElement>(
      ".vd-timepicker-clear-btn",
    )!;
    expect(nowBtn.textContent).toBe("Now");
    expect(clearBtn.textContent).toBe("Clear");

    const now = new Date();
    const snapped = snapMinutesToStep(now.getHours(), now.getMinutes(), 30);
    const expected = formatTimeSlot(snapped.hours, snapped.minutes, false);
    nowBtn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(input.value).toBe(expected);
    // List mode closes after the Now selection.
    expect(popupEl().classList.contains("is-open")).toBe(false);

    input.dispatchEvent(new Event("focus"));
    clearBtn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(input.value).toBe("");
    expect(cleared).toBe(1);
    // Clear keeps the popup open for further picking.
    expect(popupEl().classList.contains("is-open")).toBe(true);
  });

  it("no footer unless data-vd-timepicker-footer='true'", () => {
    const { wrapper } = mountHost(`<input data-vd-timepicker />`);
    inputEl(wrapper).dispatchEvent(new Event("focus"));
    expect(popupEl().querySelector(".vd-timepicker-footer")).toBeNull();
  });

  it("inline input: popup renders in place (not on body), always open, no trigger icon", () => {
    const { wrapper } = mountHost(
      `<input data-vd-timepicker data-vd-timepicker-inline value="09:30" />`,
    );
    const input = inputEl(wrapper);
    const wrap = input.closest(".vd-timepicker-input-wrap");
    expect(wrap).not.toBeNull();
    expect(wrap?.querySelector(".vd-timepicker-trigger-icon")).toBeNull();

    const popup = wrap?.parentElement?.querySelector<HTMLElement>(
      ".vd-timepicker-popup",
    );
    expect(popup).not.toBeNull();
    expect(popup?.classList.contains("vd-timepicker-inline")).toBe(true);
    expect(popup?.classList.contains("is-open")).toBe(true);
    expect(popup?.hidden).toBe(false);
    // Rendered without focus; selected slot marked.
    expect(popup?.querySelectorAll(".vd-timepicker-item")).toHaveLength(48);
    const selected = popup?.querySelector(".vd-timepicker-item.is-selected");
    expect(selected?.textContent).toBe("9:30 AM");

    // Outside click must not close an inline picker.
    document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(popup?.classList.contains("is-open")).toBe(true);
  });

  it("inline div container: renders the list into the container div", () => {
    const { wrapper } = mountHost(`<div data-vd-timepicker-inline></div>`);
    const host = wrapper.get("div[data-vd-timepicker-inline]").element;
    const popup = host.querySelector<HTMLElement>(".vd-timepicker-popup");
    expect(popup).not.toBeNull();
    expect(popup?.classList.contains("vd-timepicker-inline")).toBe(true);
    expect(popup?.hidden).toBe(false);
    expect(popup?.getAttribute("role")).toBe("listbox");
    expect(popup?.querySelectorAll(".vd-timepicker-item")).toHaveLength(48);
  });
});
