import { afterEach, describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import type { VueWrapper } from "@vue/test-utils";
import VdButtonGroup from "../../src/components/VdButtonGroup.vue";
import VdButton from "../../src/components/VdButton.vue";

const threeButtons =
  "<VdButton>Bold</VdButton>" +
  "<VdButton>Italic</VdButton>" +
  "<VdButton>Underline</VdButton>";

const buttonGroupGlobals = { components: { VdButton } };

describe("VdButtonGroup", () => {
  it("renders a div.vd-btn-group with role=group and md default size", () => {
    const wrapper = mount(VdButtonGroup, {
      slots: { default: "<button>One</button>" },
    });

    expect(wrapper.element.tagName).toBe("DIV");
    expect(wrapper.attributes("role")).toBe("group");
    expect(wrapper.classes()).toContain("vd-btn-group");
    expect(wrapper.classes()).toContain("vd-btn-group-md");
    expect(wrapper.classes()).not.toContain("vd-btn-group-vertical");
    expect(wrapper.classes()).not.toContain("vd-btn-group-full");
  });

  it.each(["sm", "md", "lg"] as const)(
    "size=%s maps to vd-btn-group-%s",
    (size) => {
      const wrapper = mount(VdButtonGroup, { props: { size } });
      expect(wrapper.classes()).toContain(`vd-btn-group-${size}`);
    },
  );

  it("vertical adds vd-btn-group-vertical", () => {
    const wrapper = mount(VdButtonGroup, { props: { vertical: true } });
    expect(wrapper.classes()).toContain("vd-btn-group-vertical");
  });

  it("fullWidth adds vd-btn-group-full", () => {
    const wrapper = mount(VdButtonGroup, { props: { fullWidth: true } });
    expect(wrapper.classes()).toContain("vd-btn-group-full");
  });

  it("renders slotted VdButtons inside the group", () => {
    const wrapper = mount(VdButtonGroup, {
      slots: {
        default: [
          '<button class="vd-btn vd-btn-primary">Left</button>',
          '<button class="vd-btn vd-btn-secondary">Right</button>',
        ].join(""),
      },
    });

    const buttons = wrapper.findAll("button.vd-btn");
    expect(buttons).toHaveLength(2);
    expect(buttons[0].text()).toBe("Left");
    expect(buttons[1].text()).toBe("Right");
  });

  it("composes with mounted VdButton components", () => {
    const wrapper = mount(VdButtonGroup, {
      props: { size: "sm" },
      slots: {
        default:
          '<VdButton variant="secondary">A</VdButton>' +
          '<VdButton variant="danger">B</VdButton>',
      },
      global: { components: { VdButton } },
    });

    expect(wrapper.classes()).toContain("vd-btn-group-sm");
    const buttons = wrapper.findAllComponents(VdButton);
    expect(buttons).toHaveLength(2);
    expect(buttons[0].classes()).toContain("vd-btn-secondary");
    expect(buttons[1].classes()).toContain("vd-btn-danger");
  });
});

describe("VdButtonGroup toolbar", () => {
  let wrapper: VueWrapper | undefined;
  let host: HTMLDivElement | undefined;

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    host?.remove();
    host = undefined;
  });

  const mountAttached = (props: Record<string, unknown> = {}) => {
    host = document.createElement("div");
    document.body.appendChild(host);
    wrapper = mount(VdButtonGroup, {
      attachTo: host,
      props,
      slots: { default: threeButtons },
      global: buttonGroupGlobals,
    });
    return wrapper;
  };

  it("toolbar swaps role and only sets aria-orientation when vertical", () => {
    const plain = mount(VdButtonGroup, {
      slots: { default: "<button>Go</button>" },
    });
    expect(plain.attributes("role")).toBe("group");
    expect(plain.attributes("aria-orientation")).toBeUndefined();

    const horizontal = mount(VdButtonGroup, {
      props: { toolbar: true },
      slots: { default: "<button>Go</button>" },
    });
    expect(horizontal.attributes("role")).toBe("toolbar");
    expect(horizontal.attributes("aria-orientation")).toBeUndefined();

    const vertical = mount(VdButtonGroup, {
      props: { toolbar: true, vertical: true },
      slots: { default: "<button>Go</button>" },
    });
    expect(vertical.attributes("role")).toBe("toolbar");
    expect(vertical.attributes("aria-orientation")).toBe("vertical");
  });

  it("ariaLabel forwards to aria-label", () => {
    const labeled = mount(VdButtonGroup, {
      props: { ariaLabel: "Text formatting" },
      slots: { default: "<button>Go</button>" },
    });
    expect(labeled.attributes("aria-label")).toBe("Text formatting");
  });

  it("gives the group a single tab stop, starting on the first button", () => {
    const group = mountAttached({ toolbar: true });
    const buttons = group.findAll("button");
    expect(buttons[0].attributes("tabindex")).toBe("0");
    expect(buttons[1].attributes("tabindex")).toBe("-1");
    expect(buttons[2].attributes("tabindex")).toBe("-1");
  });

  it("ArrowRight moves focus and the tab stop forward, wrapping at the end", async () => {
    const group = mountAttached({ toolbar: true });
    const buttons = group.findAll("button");

    await buttons[0].trigger("keydown", { key: "ArrowRight" });
    expect(document.activeElement).toBe(buttons[1].element);
    expect(buttons[1].attributes("tabindex")).toBe("0");
    expect(buttons[0].attributes("tabindex")).toBe("-1");

    await buttons[1].trigger("keydown", { key: "ArrowRight" });
    expect(document.activeElement).toBe(buttons[2].element);

    await buttons[2].trigger("keydown", { key: "ArrowRight" });
    expect(document.activeElement).toBe(buttons[0].element);
  });

  it("ArrowLeft moves backwards; Home and End jump to the ends", async () => {
    const group = mountAttached({ toolbar: true });
    const buttons = group.findAll("button");

    await buttons[0].trigger("keydown", { key: "ArrowRight" });
    await buttons[1].trigger("keydown", { key: "ArrowLeft" });
    expect(document.activeElement).toBe(buttons[0].element);

    await buttons[0].trigger("keydown", { key: "End" });
    expect(document.activeElement).toBe(buttons[2].element);

    await buttons[2].trigger("keydown", { key: "Home" });
    expect(document.activeElement).toBe(buttons[0].element);
  });

  it("vertical toolbars rove with ArrowDown/ArrowUp and ignore horizontal arrows", async () => {
    const group = mountAttached({ toolbar: true, vertical: true });
    const buttons = group.findAll("button");

    await buttons[0].trigger("keydown", { key: "ArrowRight" });
    expect(document.activeElement).not.toBe(buttons[1].element);

    await buttons[0].trigger("keydown", { key: "ArrowDown" });
    expect(document.activeElement).toBe(buttons[1].element);

    await buttons[1].trigger("keydown", { key: "ArrowUp" });
    expect(document.activeElement).toBe(buttons[0].element);
  });

  it("focusing a button (e.g. by clicking it) moves the tab stop", async () => {
    const group = mountAttached({ toolbar: true });
    const buttons = group.findAll("button");

    buttons[2].element.focus();
    expect(buttons[2].attributes("tabindex")).toBe("0");
    expect(buttons[0].attributes("tabindex")).toBe("-1");

    await buttons[2].trigger("keydown", { key: "ArrowRight" });
    expect(document.activeElement).toBe(buttons[0].element);
  });

  it("plain groups keep native tab order and ignore arrow keys", async () => {
    const group = mountAttached({});
    const buttons = group.findAll("button");
    expect(buttons[0].attributes("tabindex")).toBeUndefined();

    await buttons[0].trigger("keydown", { key: "ArrowRight" });
    expect(document.activeElement).not.toBe(buttons[1].element);
  });
});

describe("VdButtonGroup segmented selection (v-model)", () => {
  const mountSegmented = (modelValue?: string | number) =>
    mount(VdButtonGroup, {
      props: { modelValue },
      slots: {
        default:
          '<VdButton value="day">Day</VdButton>' +
          '<VdButton value="week">Week</VdButton>' +
          '<VdButton value="month">Month</VdButton>' +
          "<VdButton>Plain</VdButton>",
      },
      global: buttonGroupGlobals,
    });

  it("valued buttons mirror modelValue via aria-pressed and is-active", () => {
    const group = mountSegmented("day");
    const buttons = group.findAll("button");

    expect(buttons[0].attributes("aria-pressed")).toBe("true");
    expect(buttons[0].classes()).toContain("is-active");
    expect(buttons[1].attributes("aria-pressed")).toBe("false");
    expect(buttons[1].classes()).not.toContain("is-active");
    // A valueless button opts out of the segmented toggle semantics.
    expect(buttons[3].attributes("aria-pressed")).toBeUndefined();
    expect(buttons[3].classes()).not.toContain("is-active");
  });

  it("clicking a valued button emits update:modelValue and moves the selection", async () => {
    const group = mountSegmented("day");

    await group.findAll("button")[1].trigger("click");
    expect(group.emitted("update:modelValue")).toEqual([["week"]]);

    await group.setProps({ modelValue: "week" });
    const buttons = group.findAll("button");
    expect(buttons[1].classes()).toContain("is-active");
    expect(buttons[1].attributes("aria-pressed")).toBe("true");
    expect(buttons[0].attributes("aria-pressed")).toBe("false");
    expect(buttons[0].classes()).not.toContain("is-active");
  });

  it("re-clicking the already selected button does not re-emit", async () => {
    const group = mountSegmented("day");

    await group.findAll("button")[0].trigger("click");
    expect(group.emitted("update:modelValue")).toBeUndefined();
  });

  it("numeric values participate in the segmented selection", async () => {
    const group = mount(VdButtonGroup, {
      props: { modelValue: 2 },
      slots: {
        default:
          '<VdButton :value="1">One</VdButton><VdButton :value="2">Two</VdButton>',
      },
      global: buttonGroupGlobals,
    });
    const buttons = group.findAll("button");
    expect(buttons[0].attributes("aria-pressed")).toBe("false");
    expect(buttons[1].attributes("aria-pressed")).toBe("true");
    expect(buttons[1].classes()).toContain("is-active");

    await buttons[0].trigger("click");
    expect(group.emitted("update:modelValue")).toEqual([[1]]);
  });

  it("without a modelValue the group stays a plain group", () => {
    const group = mountSegmented(undefined);
    group.findAll("button").forEach((button) => {
      expect(button.attributes("aria-pressed")).toBeUndefined();
      expect(button.classes()).not.toContain("is-active");
    });
  });
});
