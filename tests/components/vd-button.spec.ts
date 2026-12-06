import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdButton from "../../src/components/VdButton.vue";

describe("VdButton", () => {
  it("renders a button.vd-btn with defaults: primary, md (no size class), type=button", () => {
    const wrapper = mount(VdButton, { slots: { default: "Save" } });

    expect(wrapper.element.tagName).toBe("BUTTON");
    expect(wrapper.classes()).toContain("vd-btn");
    expect(wrapper.classes()).toContain("vd-btn-primary");
    // md is the default and intentionally emits no size class.
    expect(wrapper.classes()).not.toContain("vd-btn-md");
    expect(wrapper.classes()).not.toContain("is-loading");
    expect(wrapper.attributes("type")).toBe("button");
    expect(wrapper.attributes("disabled")).toBeUndefined();
    expect(wrapper.text()).toBe("Save");
  });

  it.each([
    "primary",
    "secondary",
    "success",
    "warning",
    "danger",
    "info",
    "ghost",
    "ink",
  ] as const)("variant=%s maps to vd-btn-%s", (variant) => {
    const wrapper = mount(VdButton, { props: { variant } });
    expect(wrapper.classes()).toContain(`vd-btn-${variant}`);
  });

  it("size sm/lg map to vd-btn-sm/vd-btn-lg; md maps to no size class", () => {
    expect(mount(VdButton, { props: { size: "sm" } }).classes()).toContain(
      "vd-btn-sm",
    );
    expect(mount(VdButton, { props: { size: "lg" } }).classes()).toContain(
      "vd-btn-lg",
    );
    const md = mount(VdButton, { props: { size: "md" } }).classes();
    expect(md).not.toContain("vd-btn-md");
    expect(md.some((c) => c === "vd-btn-sm" || c === "vd-btn-lg")).toBe(false);
  });

  it("ink is a variant, not a ring or outline class", () => {
    const classes = mount(VdButton, { props: { variant: "ink" } }).classes();
    expect(classes).toContain("vd-btn-ink");
    expect(classes).not.toContain("vd-btn-outline");
    expect(classes).not.toContain("vd-btn-ring");
  });

  it("ring is opt-in: absent by default, adds vd-btn-ring when set", () => {
    expect(mount(VdButton).classes()).not.toContain("vd-btn-ring");
    expect(mount(VdButton, { props: { ring: true } }).classes()).toContain(
      "vd-btn-ring",
    );
  });

  it("ring composes with the variant and size classes", () => {
    const classes = mount(VdButton, {
      props: { ring: true, variant: "danger", size: "lg" },
    }).classes();

    expect(classes).toEqual(
      expect.arrayContaining([
        "vd-btn",
        "vd-btn-danger",
        "vd-btn-lg",
        "vd-btn-ring",
      ]),
    );
  });

  it("forwards the type prop to the native button", () => {
    const wrapper = mount(VdButton, { props: { type: "submit" } });
    expect(wrapper.attributes("type")).toBe("submit");
  });

  it("emits click with the MouseEvent when enabled", async () => {
    const wrapper = mount(VdButton);

    await wrapper.trigger("click");
    const emitted = wrapper.emitted("click");
    expect(emitted).toHaveLength(1);
    expect(emitted?.[0][0]).toBeInstanceOf(MouseEvent);
  });

  it("disabled sets the native disabled attribute and suppresses the click emit", async () => {
    const wrapper = mount(VdButton, { props: { disabled: true } });

    expect(wrapper.attributes("disabled")).toBeDefined();
    await wrapper.trigger("click");
    expect(wrapper.emitted("click")).toBeUndefined();
  });

  it("loading adds is-loading, disables the button, renders the spinner, and suppresses click", async () => {
    const wrapper = mount(VdButton, { props: { loading: true } });

    expect(wrapper.classes()).toContain("is-loading");
    expect(wrapper.attributes("disabled")).toBeDefined();

    const spinner = wrapper.get("span.vd-btn-spinner");
    expect(spinner.attributes("aria-hidden")).toBe("true");

    await wrapper.trigger("click");
    expect(wrapper.emitted("click")).toBeUndefined();
  });

  it("does not render the spinner when not loading", () => {
    const wrapper = mount(VdButton);
    expect(wrapper.find(".vd-btn-spinner").exists()).toBe(false);
  });

  it("outline applies vd-btn-outline and variant-specific outline class", () => {
    const defaultOutline = mount(VdButton, { props: { outline: true } });
    expect(defaultOutline.classes()).toContain("vd-btn-outline");
    expect(defaultOutline.classes()).toContain("vd-btn-outline-primary");

    const dangerOutline = mount(VdButton, {
      props: { variant: "danger", outline: true },
    });
    expect(dangerOutline.classes()).toContain("vd-btn-outline");
    expect(dangerOutline.classes()).toContain("vd-btn-outline-danger");
    expect(dangerOutline.classes()).not.toContain("vd-btn-danger");

    const secondaryOutline = mount(VdButton, {
      props: { variant: "secondary", outline: true },
    });
    expect(secondaryOutline.classes()).toContain("vd-btn-outline-secondary");
  });

  it("block and icon props apply vd-btn-block and vd-btn-icon classes", () => {
    const blockBtn = mount(VdButton, { props: { block: true } });
    expect(blockBtn.classes()).toContain("vd-btn-block");

    const iconBtn = mount(VdButton, { props: { icon: true } });
    expect(iconBtn.classes()).toContain("vd-btn-icon");
  });

  it("loading sets aria-busy attribute", () => {
    const notBusy = mount(VdButton, { props: { loading: false } });
    expect(notBusy.attributes("aria-busy")).toBeUndefined();

    const busy = mount(VdButton, { props: { loading: true } });
    expect(busy.attributes("aria-busy")).toBe("true");
  });

  it("icon is opt-in; circle composes with it (and works standalone)", () => {
    const plain = mount(VdButton).classes();
    expect(plain).not.toContain("vd-btn-icon");
    expect(plain).not.toContain("vd-btn-circle");

    const iconBtn = mount(VdButton, { props: { icon: true } });
    expect(iconBtn.classes()).toContain("vd-btn-icon");
    expect(iconBtn.classes()).not.toContain("vd-btn-circle");

    const circleBtn = mount(VdButton, { props: { icon: true, circle: true } });
    expect(circleBtn.classes()).toContain("vd-btn-icon");
    expect(circleBtn.classes()).toContain("vd-btn-circle");

    expect(mount(VdButton, { props: { circle: true } }).classes()).toContain(
      "vd-btn-circle",
    );
  });

  it("neutral variant maps to vd-btn-ghost-subtle (no outline)", () => {
    const wrapper = mount(VdButton, { props: { variant: "neutral" } });
    expect(wrapper.classes()).toContain("vd-btn-ghost-subtle");
    expect(wrapper.classes()).not.toContain("vd-btn-neutral");
    expect(wrapper.classes()).not.toContain("vd-btn-outline");
  });

  it("outline + neutral keeps only the neutral vd-btn-outline class", () => {
    const wrapper = mount(VdButton, {
      props: { variant: "neutral", outline: true },
    });
    expect(wrapper.classes()).toContain("vd-btn-outline");
    expect(wrapper.classes()).not.toContain("vd-btn-outline-neutral");
    expect(wrapper.classes()).not.toContain("vd-btn-outline-primary");
    expect(wrapper.classes()).not.toContain("vd-btn-ghost-subtle");
  });

  it("active adds is-active; it is absent by default", () => {
    expect(mount(VdButton).classes()).not.toContain("is-active");
    expect(mount(VdButton, { props: { active: true } }).classes()).toContain(
      "is-active",
    );
  });

  it("pressed renders aria-pressed; absent by default, false is explicit", () => {
    expect(mount(VdButton).attributes("aria-pressed")).toBeUndefined();
    expect(
      mount(VdButton, { props: { pressed: true } }).attributes("aria-pressed"),
    ).toBe("true");
    expect(
      mount(VdButton, { props: { pressed: false } }).attributes("aria-pressed"),
    ).toBe("false");
  });

  it("value is a matching token only — never a rendered attribute", () => {
    expect(
      mount(VdButton, { props: { value: "day" } }).attributes("value"),
    ).toBeUndefined();
  });
});
