import { describe, expect, it, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import VdIcon from "../../src/components/VdIcon.vue";
import {
  BUILTIN_ICON_PACK,
  setIconPackOptions,
  setIconPack,
  type IconPackDef,
} from "../../src/composables/useIconPack";

describe("VdIcon", () => {
  afterEach(() => {
    setIconPackOptions([BUILTIN_ICON_PACK]);
    setIconPack("vanduo", { persist: false });
  });

  it("renders a zero-dependency Vanduo inline SVG by default", () => {
    const wrapper = mount(VdIcon, { props: { name: "home" } });
    const svg = wrapper.get("svg");
    expect(svg.classes()).toContain("vd-icon");
    expect(svg.classes()).toContain("vd-icon-svg");
    expect(svg.attributes("aria-hidden")).toBe("true");
  });

  it("switches to filled SVG presentation when filled=true", () => {
    const wrapper = mount(VdIcon, { props: { name: "heart", filled: true } });
    const svg = wrapper.get("svg");
    expect(svg.attributes("fill")).toBe("currentColor");
    expect(svg.attributes("stroke")).toBe("none");
  });

  it.each([
    ["sm", "vd-text-base"],
    ["md", "vd-text-xl"],
    ["lg", "vd-text-2xl"],
  ] as const)("maps size=%s to the %s text class", (size, expected) => {
    const wrapper = mount(VdIcon, { props: { name: "search", size } });
    expect(wrapper.get("svg").classes()).toContain(expected);
  });

  it("defaults to the md text size", () => {
    const wrapper = mount(VdIcon, { props: { name: "search" } });
    expect(wrapper.get("svg").classes()).toContain("vd-text-xl");
  });

  it("renders a registered webfont icon pack and falls back to built-in SVG when null", () => {
    const customPack: IconPackDef = {
      key: "custom",
      name: "Custom",
      resolve: (name, { filled }) =>
        name === "home"
          ? { tag: "i", class: [filled ? "cx-fill" : "cx", "cx-home"] }
          : null,
    };
    setIconPackOptions([BUILTIN_ICON_PACK, customPack]);
    setIconPack("custom", { persist: false });

    const matched = mount(VdIcon, { props: { name: "home", filled: true } });
    expect(matched.get("i").classes()).toContain("cx-fill");
    expect(matched.get("i").classes()).toContain("cx-home");
    expect(matched.get("i").attributes("aria-hidden")).toBe("true");

    const fallback = mount(VdIcon, { props: { name: "close" } });
    expect(fallback.find("svg.vd-icon-svg").exists()).toBe(true);
  });
});
