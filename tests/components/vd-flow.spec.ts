import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdFlow from "../../src/components/VdFlow.vue";

const factory = (props: Record<string, unknown> = {}) =>
  mount(VdFlow, {
    props: { modelValue: 0, total: 3, ...props },
    slots: {
      "slide-0": "<p>First</p>",
      "slide-1": "<p>Second</p>",
      "slide-2": "<p>Third</p>",
    },
  });

describe("VdFlow", () => {
  it("renders a carousel region with a track of slides", () => {
    const wrapper = factory();
    const root = wrapper.get("div.vd-flow");
    expect(root.attributes("role")).toBe("region");
    expect(root.attributes("aria-roledescription")).toBe("carousel");

    const slides = root.findAll(".vd-flow-track > .vd-flow-slide");
    expect(slides).toHaveLength(3);
    expect(slides[0]!.text()).toBe("First");
    expect(slides[2]!.text()).toBe("Third");
  });

  it("hides non-current slides via aria-hidden", () => {
    const wrapper = factory();
    const slides = wrapper.findAll(".vd-flow-slide");
    expect(slides[0]!.attributes("aria-hidden")).toBe("false");
    expect(slides[1]!.attributes("aria-hidden")).toBe("true");
    expect(slides[2]!.attributes("aria-hidden")).toBe("true");
  });

  it("translates the track according to the current index", async () => {
    const wrapper = factory();
    const track = wrapper.get(".vd-flow-track");
    expect(track.attributes("style")).toContain("translateX(-0%)");

    await wrapper.get("button[aria-label='Next slide']").trigger("click");
    expect(track.attributes("style")).toContain("translateX(-100%)");
  });

  it("starts from the given modelValue", () => {
    const wrapper = factory({ modelValue: 1 });
    expect(wrapper.get(".vd-flow-position").text()).toBe("2 / 3");
    expect(
      wrapper.findAll(".vd-flow-slide")[1]!.attributes("aria-hidden"),
    ).toBe("false");
  });

  it("renders prev/next controls with the position indicator", () => {
    const wrapper = factory();
    const controls = wrapper.get(".vd-flow-controls");
    const prev = controls.get("button[aria-label='Previous slide']");
    const next = controls.get("button[aria-label='Next slide']");

    for (const button of [prev, next]) {
      expect(button.classes()).toEqual(
        expect.arrayContaining(["vd-btn", "vd-btn-ghost", "vd-btn-icon"]),
      );
      expect(button.attributes("type")).toBe("button");
    }
    expect(controls.get(".vd-flow-position").text()).toBe("1 / 3");
  });

  it("hides controls for single-slide flows", () => {
    const wrapper = mount(VdFlow, { props: { modelValue: 0, total: 1 } });
    expect(wrapper.find(".vd-flow-controls").exists()).toBe(false);
  });

  it("disables prev on the first slide and next on the last", async () => {
    const wrapper = factory();
    const prev = wrapper.get("button[aria-label='Previous slide']");
    const next = wrapper.get("button[aria-label='Next slide']");

    expect(prev.attributes("disabled")).toBeDefined();
    expect(next.attributes("disabled")).toBeUndefined();

    await next.trigger("click");
    await next.trigger("click");

    expect(wrapper.get(".vd-flow-position").text()).toBe("3 / 3");
    expect(prev.attributes("disabled")).toBeUndefined();
    expect(next.attributes("disabled")).toBeDefined();
  });

  it("emits update:modelValue when navigating", async () => {
    const wrapper = factory();
    const next = wrapper.get("button[aria-label='Next slide']");
    const prev = wrapper.get("button[aria-label='Previous slide']");

    await next.trigger("click");
    await next.trigger("click");
    await prev.trigger("click");

    expect(wrapper.emitted("update:modelValue")).toEqual([[1], [2], [1]]);
  });

  it("clamps navigation and does not emit when the index is unchanged", async () => {
    const wrapper = factory({ total: 2 });
    const exposed = wrapper.vm as unknown as {
      go: (n: number) => void;
      next: () => void;
      prev: () => void;
    };

    exposed.prev(); // already at 0 -> clamped, no emit
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();

    exposed.go(99); // clamped to last slide
    expect(wrapper.emitted("update:modelValue")).toEqual([[1]]);

    exposed.next(); // already at last -> no additional emit
    expect(wrapper.emitted("update:modelValue")).toEqual([[1]]);
  });

  it("syncs the internal index when modelValue changes externally", async () => {
    const wrapper = factory();
    await wrapper.setProps({ modelValue: 2 });

    expect(wrapper.get(".vd-flow-position").text()).toBe("3 / 3");
    expect(wrapper.get(".vd-flow-track").attributes("style")).toContain(
      "translateX(-200%)",
    );
    expect(
      wrapper.findAll(".vd-flow-slide")[2]!.attributes("aria-hidden"),
    ).toBe("false");
  });

  it("wraps navigation instead of clamping when loop is enabled", async () => {
    const wrapper = factory({ loop: true });
    const prev = wrapper.get("button[aria-label='Previous slide']");
    const next = wrapper.get("button[aria-label='Next slide']");

    expect(prev.attributes("disabled")).toBeUndefined();
    expect(next.attributes("disabled")).toBeUndefined();

    await prev.trigger("click"); // 0 -> wraps to last
    expect(wrapper.get(".vd-flow-position").text()).toBe("3 / 3");
    expect(wrapper.emitted("update:modelValue")).toEqual([[2]]);

    await next.trigger("click"); // last -> wraps to first
    expect(wrapper.get(".vd-flow-position").text()).toBe("1 / 3");
    expect(wrapper.emitted("update:modelValue")).toEqual([[2], [0]]);
  });

  it("renders overlay prev/next controls with icons when controls='overlay'", () => {
    const wrapper = factory({ controls: "overlay" });

    expect(wrapper.find(".vd-flow-controls").exists()).toBe(false);
    const prev = wrapper.get(".vd-flow-prev");
    const next = wrapper.get(".vd-flow-next");
    expect(prev.attributes("aria-label")).toBe("Previous slide");
    expect(next.attributes("aria-label")).toBe("Next slide");
    expect(prev.find("svg.vd-icon").exists()).toBe(true);
    expect(next.find("svg.vd-icon").exists()).toBe(true);
  });

  it("renders no controls at all when controls='none'", () => {
    const wrapper = factory({ controls: "none" });

    expect(wrapper.find(".vd-flow-controls").exists()).toBe(false);
    expect(wrapper.find(".vd-flow-prev").exists()).toBe(false);
    expect(wrapper.find(".vd-flow-next").exists()).toBe(false);
  });

  it("renders icon-based inline controls (no raw text chevrons)", () => {
    const wrapper = factory();
    const prev = wrapper.get("button[aria-label='Previous slide']");
    const next = wrapper.get("button[aria-label='Next slide']");

    expect(prev.find("svg.vd-icon").exists()).toBe(true);
    expect(next.find("svg.vd-icon").exists()).toBe(true);
    expect(prev.text().trim()).toBe("");
    expect(next.text().trim()).toBe("");
  });

  it("renders indicators that jump to the clicked slide", async () => {
    const wrapper = factory({ indicators: true });
    const dots = wrapper.findAll(".vd-flow-indicator");

    expect(dots).toHaveLength(3);
    expect(dots[0]!.classes()).toContain("is-active");
    expect(dots[0]!.attributes("aria-current")).toBe("true");
    expect(dots[1]!.attributes("aria-current")).toBe("false");
    expect(dots[2]!.attributes("aria-label")).toBe("Go to slide 3");

    await dots[2]!.trigger("click");
    expect(wrapper.get(".vd-flow-position").text()).toBe("3 / 3");
    expect(dots[2]!.classes()).toContain("is-active");
    expect(wrapper.emitted("update:modelValue")).toEqual([[2]]);
  });

  it("applies fade and size variant classes and marks the active slide", () => {
    const wrapper = factory({ fade: true, size: "lg" });
    const root = wrapper.get("div.vd-flow");

    expect(root.classes()).toContain("vd-flow-fade");
    expect(root.classes()).toContain("vd-flow-lg");
    const slides = wrapper.findAll(".vd-flow-slide");
    expect(slides[0]!.classes()).toContain("is-active");
    expect(slides[1]!.classes()).not.toContain("is-active");
  });

  it("applies the compact size variant", () => {
    const wrapper = factory({ size: "compact" });
    expect(wrapper.get("div.vd-flow").classes()).toContain("vd-flow-compact");
  });

  it("navigates with ArrowLeft/ArrowRight keys on the region", async () => {
    const wrapper = factory();
    const root = wrapper.get("div.vd-flow");

    await root.trigger("keydown", { key: "ArrowRight" });
    expect(wrapper.get(".vd-flow-position").text()).toBe("2 / 3");
    await root.trigger("keydown", { key: "ArrowLeft" });
    expect(wrapper.get(".vd-flow-position").text()).toBe("1 / 3");
  });

  it("labels each slide as a group and announces changes via aria-live", async () => {
    const wrapper = factory();
    const first = wrapper.findAll(".vd-flow-slide")[0]!;

    expect(first.attributes("role")).toBe("group");
    expect(first.attributes("aria-roledescription")).toBe("slide");
    expect(first.attributes("aria-label")).toBe("Slide 1 of 3");

    const live = wrapper.get("[aria-live='polite']");
    expect(live.attributes("aria-atomic")).toBe("true");
    expect(live.text()).toBe("");

    await wrapper.get("button[aria-label='Next slide']").trigger("click");
    expect(wrapper.get("[aria-live='polite']").text()).toBe("Slide 2 of 3");
  });

  it("uses the custom ariaLabel on the carousel region", () => {
    const wrapper = factory({ ariaLabel: "Gallery" });
    expect(wrapper.get("div.vd-flow").attributes("aria-label")).toBe("Gallery");
  });

  it("renders an autoplay pause toggle that switches label and icon (no aria-pressed)", async () => {
    const wrapper = factory({ autoplay: true });
    const pause = wrapper.get(".vd-flow-pause");

    expect(pause.attributes("type")).toBe("button");
    expect(pause.attributes("aria-label")).toBe("Pause slide rotation");
    expect(pause.attributes("aria-pressed")).toBeUndefined();
    expect(pause.find("svg.vd-icon").exists()).toBe(true);

    await pause.trigger("click");
    const toggled = wrapper.get(".vd-flow-pause");
    expect(toggled.attributes("aria-label")).toBe("Start slide rotation");
    expect(toggled.attributes("aria-pressed")).toBeUndefined();
  });

  it("hides the autoplay pause toggle for single-slide flows", () => {
    const wrapper = mount(VdFlow, {
      props: { modelValue: 0, total: 1, autoplay: true },
    });
    expect(wrapper.find(".vd-flow-pause").exists()).toBe(false);
  });
});
