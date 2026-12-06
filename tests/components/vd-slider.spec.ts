/**
 * VdSlider — labelled range input with v-model:number, plus range,
 * size/variant, tooltip, tick and formatValue coverage.
 */
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import VdSlider from "../../src/components/VdSlider.vue";

const progressOf = (el: unknown): string =>
  (el as HTMLInputElement).style.getPropertyValue("--vd-slider-progress");

describe("VdSlider", () => {
  it("renders the field structure with range defaults and aria values", () => {
    const w = mount(VdSlider, { props: { modelValue: 25 } });

    expect(w.classes()).toContain("vd-slider-field");
    expect(w.find(".vd-slider-row").exists()).toBe(true);

    const input = w.find("input.vd-slider");
    expect(input.exists()).toBe(true);
    expect(input.attributes("type")).toBe("range");
    expect(input.attributes("min")).toBe("0");
    expect(input.attributes("max")).toBe("100");
    expect(input.attributes("step")).toBe("1");
    expect((input.element as HTMLInputElement).value).toBe("25");
    expect(input.attributes("aria-valuemin")).toBe("0");
    expect(input.attributes("aria-valuemax")).toBe("100");
    expect(input.attributes("aria-valuenow")).toBe("25");
    expect(input.attributes("disabled")).toBeUndefined();
  });

  it("passes min/max/step through to both attrs and aria bounds", () => {
    const w = mount(VdSlider, {
      props: { modelValue: 2, min: 1, max: 5, step: 0.5 },
    });
    const input = w.find("input.vd-slider");
    expect(input.attributes("min")).toBe("1");
    expect(input.attributes("max")).toBe("5");
    expect(input.attributes("step")).toBe("0.5");
    expect(input.attributes("aria-valuemin")).toBe("1");
    expect(input.attributes("aria-valuemax")).toBe("5");
    expect(input.attributes("aria-valuenow")).toBe("2");
  });

  it("renders no label element without a label prop", () => {
    const w = mount(VdSlider, { props: { modelValue: 0 } });
    expect(w.find("label").exists()).toBe(false);
  });

  it("wires the label to the input via the id prop", () => {
    const w = mount(VdSlider, {
      props: { modelValue: 10, label: "Volume", id: "vol", name: "volume" },
    });
    const label = w.find("label.vd-form-label");
    expect(label.text()).toBe("Volume");
    expect(label.attributes("for")).toBe("vol");
    const input = w.find("input.vd-slider");
    expect(input.attributes("id")).toBe("vol");
    expect(input.attributes("name")).toBe("volume");
  });

  it("falls back to the name prop for the id", () => {
    const w = mount(VdSlider, {
      props: { modelValue: 10, label: "Volume", name: "volume" },
    });
    expect(w.find("label").attributes("for")).toBe("volume");
    expect(w.find("input").attributes("id")).toBe("volume");
  });

  it("generates a stable auto id when neither id nor name is set", () => {
    const w = mount(VdSlider, { props: { modelValue: 10, label: "Volume" } });
    const id = w.find("input").attributes("id");
    expect(id).toBeTruthy();
    expect(w.find("label").attributes("for")).toBe(id);
  });

  it("shows the current value only when showValue is set", () => {
    const without = mount(VdSlider, { props: { modelValue: 30 } });
    expect(without.find(".vd-slider-value").exists()).toBe(false);

    const w = mount(VdSlider, { props: { modelValue: 30, showValue: true } });
    expect(w.find(".vd-slider-value").text()).toBe("30");
  });

  it("disables the input when disabled=true", () => {
    const w = mount(VdSlider, { props: { modelValue: 0, disabled: true } });
    expect(w.find("input").attributes("disabled")).toBeDefined();
  });

  it("emits update:modelValue with a number on input", async () => {
    const w = mount(VdSlider, { props: { modelValue: 10 } });
    await w.find("input").setValue("42");
    expect(w.emitted("update:modelValue")).toEqual([[42]]);
  });

  it("reflects an external modelValue update back into the input", async () => {
    const w = mount(VdSlider, { props: { modelValue: 10 } });
    await w.setProps({ modelValue: 60 });
    const input = w.find("input");
    expect((input.element as HTMLInputElement).value).toBe("60");
    expect(input.attributes("aria-valuenow")).toBe("60");
  });

  it("binds --vd-slider-progress on the input for the CSS track fill", () => {
    const w = mount(VdSlider, { props: { modelValue: 25 } });
    expect(progressOf(w.find("input.vd-slider").element)).toBe("25%");

    // clamped and recomputed when the model changes
    const w2 = mount(VdSlider, {
      props: { modelValue: 0, min: 10, max: 110 },
    });
    expect(progressOf(w2.find("input.vd-slider").element)).toBe("0%");
  });

  it("computes progress against a non-zero min and clamps to 0-100%", async () => {
    const w = mount(VdSlider, {
      props: { modelValue: 60, min: 10, max: 110 },
    });
    expect(progressOf(w.find("input.vd-slider").element)).toBe("50%");
    await w.setProps({ modelValue: 110 });
    expect(progressOf(w.find("input.vd-slider").element)).toBe("100%");
  });

  it("maps size props to slider and field modifier classes", () => {
    const sm = mount(VdSlider, { props: { modelValue: 0, size: "sm" } });
    expect(sm.find("input.vd-slider").classes()).toContain("vd-slider-sm");
    expect(sm.classes()).toContain("vd-slider-field-sm");

    const lg = mount(VdSlider, { props: { modelValue: 0, size: "lg" } });
    expect(lg.find("input.vd-slider").classes()).toContain("vd-slider-lg");
    expect(lg.classes()).toContain("vd-slider-field-lg");

    const md = mount(VdSlider, { props: { modelValue: 0 } });
    expect(md.find("input.vd-slider").classes()).toEqual(["vd-slider"]);
    expect(md.classes()).toEqual(["vd-slider-field"]);
  });

  it("maps variant props to status color modifier classes", () => {
    const w = mount(VdSlider, {
      props: { modelValue: 0, variant: "danger" },
    });
    expect(w.find("input.vd-slider").classes()).toContain("vd-slider-danger");

    const primary = mount(VdSlider, { props: { modelValue: 0 } });
    expect(primary.find("input.vd-slider").classes()).toEqual(["vd-slider"]);
  });

  it("passes ariaLabel through as aria-label", () => {
    const w = mount(VdSlider, {
      props: { modelValue: 0, ariaLabel: "Brightness" },
    });
    expect(w.find("input.vd-slider").attributes("aria-label")).toBe(
      "Brightness",
    );
  });

  it("renders a hidden tooltip only when tooltip is set", () => {
    const without = mount(VdSlider, { props: { modelValue: 30 } });
    expect(without.find(".vd-slider-tooltip").exists()).toBe(false);

    const w = mount(VdSlider, { props: { modelValue: 30, tooltip: true } });
    const tooltip = w.find(".vd-slider-tooltip");
    expect(tooltip.exists()).toBe(true);
    expect(tooltip.text()).toBe("30");
    expect(tooltip.classes()).not.toContain("is-visible");
    expect(progressOf(tooltip.element)).toBe("30%");
  });

  it("pins the tooltip visible with tooltip='always'", () => {
    const w = mount(VdSlider, {
      props: { modelValue: 30, tooltip: "always" },
    });
    const tooltip = w.find(".vd-slider-tooltip");
    expect(tooltip.classes()).toContain("is-visible");
    expect(tooltip.text()).toBe("30");
  });

  it("formats the value and tooltip through formatValue", () => {
    const w = mount(VdSlider, {
      props: {
        modelValue: 30,
        showValue: true,
        tooltip: "always",
        formatValue: (v: number) => `${v}%`,
      },
    });
    expect(w.find(".vd-slider-value").text()).toBe("30%");
    expect(w.find(".vd-slider-tooltip").text()).toBe("30%");
  });

  it("generates evenly spaced ticks when ticks=true and steps <= 20", () => {
    const w = mount(VdSlider, {
      props: { modelValue: 50, min: 0, max: 100, step: 25, ticks: true },
    });
    const ticks = w.findAll(".vd-slider-tick");
    expect(ticks).toHaveLength(5);
    const labels = ticks.map((t) => t.find(".vd-slider-tick-label").text());
    expect(labels).toEqual(["0", "25", "50", "75", "100"]);
    const active = ticks.filter((t) => t.classes().includes("is-active"));
    expect(active).toHaveLength(3); // 0, 25, 50 are <= 50
  });

  it("renders no ticks when ticks=true would exceed 20 steps", () => {
    const w = mount(VdSlider, { props: { modelValue: 50, ticks: true } });
    expect(w.find(".vd-slider-ticks").exists()).toBe(false);
  });

  it("renders an explicit tick list, marking in-range ticks active", () => {
    const w = mount(VdSlider, {
      props: { modelValue: 50, ticks: [0, 25, 50, 100] },
    });
    const ticks = w.findAll(".vd-slider-tick");
    expect(ticks).toHaveLength(4);
    expect(
      ticks.filter((t) => t.classes().includes("is-active")),
    ).toHaveLength(3);
  });

  it("hides tick labels when there are more than 11 ticks", () => {
    const w = mount(VdSlider, {
      props: { modelValue: 8, min: 0, max: 20, step: 1, ticks: true },
    });
    expect(w.findAll(".vd-slider-tick")).toHaveLength(21);
    expect(w.find(".vd-slider-tick-label").exists()).toBe(false);
  });

  describe("range mode", () => {
    it("auto-detects an array modelValue and renders two stacked thumbs", () => {
      const w = mount(VdSlider, { props: { modelValue: [20, 80] } });

      const container = w.find(".vd-slider-range");
      expect(container.exists()).toBe(true);
      const el = container.element as HTMLElement;
      expect(el.style.getPropertyValue("--vd-slider-start")).toBe("20%");
      expect(el.style.getPropertyValue("--vd-slider-end")).toBe("80%");
      expect(w.find(".vd-slider-range-track").exists()).toBe(true);

      const inputs = w.findAll("input.vd-slider-range-input");
      expect(inputs).toHaveLength(2);
      const low = inputs[0];
      const high = inputs[1];
      expect((low.element as HTMLInputElement).value).toBe("20");
      expect((high.element as HTMLInputElement).value).toBe("80");
      // each thumb is fenced by the other so low <= high always holds
      expect(low.attributes("max")).toBe("80");
      expect(high.attributes("min")).toBe("20");
      expect(low.attributes("aria-valuenow")).toBe("20");
      expect(high.attributes("aria-valuenow")).toBe("80");
    });

    it("normalizes a reversed tuple and honors an explicit range flag", () => {
      const reversed = mount(VdSlider, { props: { modelValue: [80, 20] } });
      const inputs = reversed.findAll("input.vd-slider-range-input");
      expect((inputs[0].element as HTMLInputElement).value).toBe("20");
      expect((inputs[1].element as HTMLInputElement).value).toBe("80");

      const flagged = mount(VdSlider, {
        props: { modelValue: 30, range: true },
      });
      const inputs2 = flagged.findAll("input.vd-slider-range-input");
      expect((inputs2[0].element as HTMLInputElement).value).toBe("30");
      expect((inputs2[1].element as HTMLInputElement).value).toBe("100");
    });

    it("emits a clamped [low, high] tuple when either thumb moves", async () => {
      const w = mount(VdSlider, { props: { modelValue: [20, 80] } });
      const inputs = w.findAll("input.vd-slider-range-input");

      await inputs[0].setValue("40");
      expect(w.emitted("update:modelValue")).toEqual([[[40, 80]]]);

      // low thumb can never push past the high thumb
      await inputs[0].setValue("95");
      expect(w.emitted("update:modelValue")).toEqual([
        [[40, 80]],
        [[80, 80]],
      ]);

      await inputs[1].setValue("10");
      const emitted = w.emitted("update:modelValue");
      // the high thumb can never drop below the low thumb (20)
      expect(emitted?.at(-1)).toEqual([[20, 20]]);
    });

    it("reflects external tuple updates and binds size/variant classes", async () => {
      const w = mount(VdSlider, {
        props: {
          modelValue: [20, 80],
          size: "lg",
          variant: "success",
        },
      });
      const container = w.find(".vd-slider-range");
      expect(container.classes()).toContain("vd-slider-lg");
      expect(container.classes()).toContain("vd-slider-success");

      await w.setProps({ modelValue: [10, 60] });
      const el = container.element as HTMLElement;
      expect(el.style.getPropertyValue("--vd-slider-start")).toBe("10%");
      expect(el.style.getPropertyValue("--vd-slider-end")).toBe("60%");
      const inputs = w.findAll("input.vd-slider-range-input");
      expect((inputs[0].element as HTMLInputElement).value).toBe("10");
      expect((inputs[1].element as HTMLInputElement).value).toBe("60");
    });

    it("renders two tooltips and a formatted range value", () => {
      const w = mount(VdSlider, {
        props: {
          modelValue: [20, 80],
          tooltip: "always",
          showValue: true,
          formatValue: (v: number) => `${v}px`,
        },
      });
      const tooltips = w.findAll(".vd-slider-tooltip");
      expect(tooltips).toHaveLength(2);
      expect(tooltips.every((t) => t.classes().includes("is-visible"))).toBe(
        true,
      );
      expect(tooltips[0].text()).toBe("20px");
      expect(tooltips[1].text()).toBe("80px");
      expect(w.get(".vd-slider-value").text()).toBe("20px – 80px");
    });

    it("marks only between-thumb ticks active and disables both thumbs", () => {
      const w = mount(VdSlider, {
        props: {
          modelValue: [25, 75],
          ticks: [0, 25, 50, 75, 100],
          disabled: true,
        },
      });
      const ticks = w.findAll(".vd-slider-tick");
      expect(ticks).toHaveLength(5);
      expect(ticks[0].classes()).not.toContain("is-active");
      expect(ticks[1].classes()).toContain("is-active");
      expect(ticks[2].classes()).toContain("is-active");
      expect(ticks[3].classes()).toContain("is-active");
      expect(ticks[4].classes()).not.toContain("is-active");

      const inputs = w.findAll("input.vd-slider-range-input");
      expect(inputs[0].attributes("disabled")).toBeDefined();
      expect(inputs[1].attributes("disabled")).toBeDefined();
    });

    it("links the label to the low thumb id and gives both thumbs aria labels", () => {
      const w = mount(VdSlider, {
        props: { modelValue: [20, 80], label: "Price", id: "price" },
      });
      const label = w.get("label.vd-form-label");
      expect(label.attributes("for")).toBe("price-min");
      const inputs = w.findAll("input.vd-slider-range-input");
      expect(inputs[0].attributes("id")).toBe("price-min");
      expect(inputs[1].attributes("id")).toBe("price-max");
      expect(inputs[0].attributes("aria-label")).toBe("Price low");
      expect(inputs[1].attributes("aria-label")).toBe("Price high");
    });
  });
});
