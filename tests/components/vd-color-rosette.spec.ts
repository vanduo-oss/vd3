import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdColorRosette from "../../src/components/VdColorRosette.vue";
import type { ColorRosetteOption } from "../../src/components/VdColorRosette.vue";

const options: readonly ColorRosetteOption[] = [
  { value: "red", label: "Red", color: "#fa5252" },
  { value: "blue", label: "Blue", color: "#4c6ef5" },
  { value: "green", label: "Green", color: "#40c057" },
  { value: "violet", label: "Violet", color: "#7950f2" },
];

const factory = (props: Record<string, unknown> = {}) =>
  mount(VdColorRosette, {
    props: {
      options,
      modelValue: "blue",
      ariaLabel: "Sample colors",
      ...props,
    },
  });

describe("VdColorRosette", () => {
  it("renders a blade radiogroup with the flared path and an upright left label", () => {
    const wrapper = factory();
    expect(wrapper.attributes("role")).toBe("radiogroup");
    expect(wrapper.classes()).toContain("vd-color-rosette");
    expect(wrapper.classes()).toContain("is-blade");
    expect(wrapper.classes()).not.toContain("is-dot");

    const items = wrapper.findAll(".vd-color-rosette-item");
    expect(items).toHaveLength(4);
    expect(
      items.every((item) =>
        item.find("svg.vd-color-rosette-shape path").exists(),
      ),
    ).toBe(true);
    expect(items.some((item) => item.classes().includes("is-left"))).toBe(true);

    const checked = wrapper.get('[aria-checked="true"]');
    expect(checked.attributes("data-value")).toBe("blue");
    expect(checked.attributes("tabindex")).toBe("0");
    expect(wrapper.findAll('[tabindex="-1"]')).toHaveLength(3);
  });

  it("renders a dot ring without the paddle", () => {
    const wrapper = factory({ shape: "dot" });
    expect(wrapper.classes()).toContain("is-dot");
    expect(wrapper.find("svg").exists()).toBe(false);
    expect(wrapper.findAll(".vd-color-rosette-swatch")).toHaveLength(5);
  });

  it("emits the chosen value and reports hover without committing", async () => {
    const wrapper = factory();
    await wrapper.get('[data-value="green"]').trigger("mouseenter");
    expect(wrapper.emitted("hover")?.at(-1)).toEqual(["green"]);
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();

    await wrapper.get('[data-value="green"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["green"]);
  });

  it("moves the checked option with arrow keys", async () => {
    const wrapper = factory();
    await wrapper.trigger("keydown", { key: "ArrowRight" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["green"]);

    await wrapper.setProps({ modelValue: "violet" });
    await wrapper.trigger("keydown", { key: "Home" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["red"]);
  });

  it("emits leave when the pointer exits the wheel", async () => {
    const wrapper = factory();
    await wrapper.trigger("mouseleave");
    expect(wrapper.emitted("leave")).toHaveLength(1);
  });
});
