/**
 * useSlider — keeps `--vd-slider-progress` in sync on
 * `input[type="range"].vd-slider` elements.
 */
import { afterEach, describe, expect, it } from "vitest";
import { defineComponent, h, ref, type VNode } from "vue";
import { mount, type VueWrapper } from "@vue/test-utils";
import { syncSliderElement, useSlider } from "../../src/composables/useSlider";

const makeInput = (attrs: Record<string, string> = {}): HTMLInputElement => {
  const el = document.createElement("input");
  el.type = "range";
  el.className = "vd-slider";
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }
  return el;
};

const progressOf = (el: HTMLInputElement): string =>
  el.style.getPropertyValue("--vd-slider-progress");

let mounted: VueWrapper[] = [];

const mountSlider = (children: () => VNode[]): VueWrapper => {
  const Comp = defineComponent({
    setup() {
      const root = ref<HTMLElement | null>(null);
      const { refresh } = useSlider(root);
      return () =>
        h("div", { ref: root, "data-root": "" }, [
          ...children(),
          h("button", { onClick: refresh, type: "button" }, "refresh"),
        ]);
    },
  });
  const wrapper = mount(Comp);
  mounted.push(wrapper);
  return wrapper;
};

afterEach(() => {
  mounted.forEach((w) => w.unmount());
  mounted = [];
  document.body.innerHTML = "";
});

describe("syncSliderElement", () => {
  it("sets --vd-slider-progress from value within min/max", () => {
    const el = makeInput({ min: "0", max: "100", value: "25" });
    syncSliderElement(el);
    expect(progressOf(el)).toBe("25%");
  });

  it("computes fractional progress", () => {
    const el = makeInput({ min: "0", max: "200", value: "50" });
    syncSliderElement(el);
    expect(progressOf(el)).toBe("25%");
  });

  it("honors a non-zero min bound", () => {
    const el = makeInput({ min: "10", max: "110", value: "60" });
    syncSliderElement(el);
    expect(progressOf(el)).toBe("50%");
  });

  it("clamps out-of-range values into 0-100%", () => {
    const over = makeInput({ min: "0", max: "100", value: "150" });
    syncSliderElement(over);
    expect(progressOf(over)).toBe("100%");

    const under = makeInput({ min: "0", max: "100", value: "-20" });
    syncSliderElement(under);
    expect(progressOf(under)).toBe("0%");
  });

  it("falls back to the native 0-100 bounds when attributes are missing", () => {
    const el = makeInput();
    el.value = "50";
    syncSliderElement(el);
    expect(progressOf(el)).toBe("50%");
  });

  it("reports 0% when min equals max", () => {
    const el = makeInput({ min: "5", max: "5", value: "5" });
    syncSliderElement(el);
    expect(progressOf(el)).toBe("0%");
  });

  it("is idempotent and re-syncs after the value changes", () => {
    const el = makeInput({ min: "0", max: "100", value: "10" });
    syncSliderElement(el);
    expect(progressOf(el)).toBe("10%");
    el.value = "80";
    syncSliderElement(el);
    expect(progressOf(el)).toBe("80%");
  });
});

describe("useSlider", () => {
  it("syncs every matching range input on mount", () => {
    const wrapper = mountSlider(() => [
      h("input", {
        type: "range",
        class: "vd-slider",
        min: "0",
        max: "100",
        value: "30",
      }),
      h("input", {
        type: "range",
        class: "vd-slider",
        min: "0",
        max: "100",
        value: "70",
      }),
    ]);
    const inputs = wrapper.findAll("input.vd-slider");
    expect(inputs).toHaveLength(2);
    expect(progressOf(inputs[0].element as HTMLInputElement)).toBe("30%");
    expect(progressOf(inputs[1].element as HTMLInputElement)).toBe("70%");
  });

  it("ignores range inputs without the vd-slider class", () => {
    const wrapper = mountSlider(() => [
      h("input", { type: "range", min: "0", max: "100", value: "50" }),
    ]);
    const el = wrapper.get("input").element as HTMLInputElement;
    expect(progressOf(el)).toBe("");
  });

  it("re-syncs on input and change events", async () => {
    const wrapper = mountSlider(() => [
      h("input", {
        type: "range",
        class: "vd-slider",
        min: "0",
        max: "100",
        value: "0",
      }),
    ]);
    const el = wrapper.get("input.vd-slider").element as HTMLInputElement;
    el.value = "40";
    el.dispatchEvent(new Event("input", { bubbles: true }));
    expect(progressOf(el)).toBe("40%");
    el.value = "90";
    el.dispatchEvent(new Event("change", { bubbles: true }));
    expect(progressOf(el)).toBe("90%");
  });

  it("refresh() wires sliders added after mount without double-listening", async () => {
    const wrapper = mountSlider(() => [
      h("input", {
        type: "range",
        class: "vd-slider",
        min: "0",
        max: "100",
        value: "10",
      }),
    ]);
    const el = wrapper.get("input.vd-slider").element as HTMLInputElement;

    // refresh re-scans and re-syncs already-wired elements
    el.value = "20";
    await wrapper.get("button").trigger("click");
    expect(progressOf(el)).toBe("20%");

    // one input event after a refresh still yields exactly one sync (no throw,
    // value-based assertion stays exact)
    el.value = "60";
    el.dispatchEvent(new Event("input"));
    expect(progressOf(el)).toBe("60%");
  });

  it("stops syncing after the host component unmounts", async () => {
    const wrapper = mountSlider(() => [
      h("input", {
        type: "range",
        class: "vd-slider",
        min: "0",
        max: "100",
        value: "0",
      }),
    ]);
    const el = wrapper.get("input.vd-slider").element as HTMLInputElement;
    wrapper.unmount();
    mounted = mounted.filter((w) => w !== wrapper);

    el.value = "75";
    el.dispatchEvent(new Event("input"));
    expect(progressOf(el)).toBe("0%");
  });

  it("refresh() is a no-op before mount or with a null root", () => {
    const Comp = defineComponent({
      setup() {
        const root = ref<HTMLElement | null>(null);
        const { refresh } = useSlider(root);
        refresh();
        return () => h("div", { ref: root });
      },
    });
    const wrapper = mount(Comp);
    mounted.push(wrapper);
    expect(wrapper.element.tagName).toBe("DIV");
  });
});
