import { afterEach, describe, expect, it, vi } from "vitest";
import { defineComponent, ref } from "vue";
import { mount } from "@vue/test-utils";
import { useFlexDeck } from "../../src/composables/useFlexDeck";

const Host = defineComponent({
  setup() {
    const root = ref<HTMLElement | null>(null);
    useFlexDeck(root);
    return { root };
  },
  template: `
    <div ref="root" class="vd-flex-deck">
      <div class="vd-flex-deck-item is-active">A</div>
      <div class="vd-flex-deck-item">B</div>
      <div class="vd-flex-deck-item">C</div>
    </div>
  `,
});

describe("useFlexDeck", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("wires role, tabindex, aria-pressed, and click activation", async () => {
    const wrapper = mount(Host, { attachTo: document.body });
    const items = wrapper.findAll(".vd-flex-deck-item");
    expect(items[0].attributes("role")).toBe("button");
    expect(items[0].attributes("tabindex")).toBe("0");
    expect(items[0].attributes("aria-pressed")).toBe("true");
    expect(items[1].attributes("aria-pressed")).toBe("false");

    await items[1].trigger("click");
    expect(items[1].classes()).toContain("is-active");
    expect(items[0].classes()).not.toContain("is-active");
    wrapper.unmount();
  });

  it("supports keyboard navigation (Enter, Space, ArrowLeft/Right, ArrowUp/Down when vertical, Home, End)", async () => {
    const wrapper = mount(Host, { attachTo: document.body });
    const items = wrapper.findAll(".vd-flex-deck-item");
    for (const item of items) {
      Object.defineProperty(item.element, "offsetParent", {
        value: document.body,
        configurable: true,
      });
    }

    // Enter / Space on an item activates it
    await items[2].trigger("keydown", { key: "Enter" });
    expect(items[2].classes()).toContain("is-active");
    await items[1].trigger("keydown", { key: " " });
    expect(items[1].classes()).toContain("is-active");

    // Unrelated key and non-item Enter are ignored
    await wrapper.get(".vd-flex-deck").trigger("keydown", { key: "Enter" });
    await items[1].trigger("keydown", { key: "Tab" });

    // Horizontal mode: ArrowUp/ArrowDown do nothing; ArrowLeft/Right, Home, End move active item
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      flexDirection: "row",
    } as CSSStyleDeclaration);
    await items[1].trigger("keydown", { key: "ArrowUp" });
    expect(items[1].classes()).toContain("is-active");

    await items[1].trigger("keydown", { key: "ArrowRight" });
    expect(items[2].classes()).toContain("is-active");

    await items[2].trigger("keydown", { key: "ArrowLeft" });
    expect(items[1].classes()).toContain("is-active");

    await items[1].trigger("keydown", { key: "Home" });
    expect(items[0].classes()).toContain("is-active");

    await items[0].trigger("keydown", { key: "End" });
    expect(items[2].classes()).toContain("is-active");

    // Vertical column mode: ArrowUp and ArrowDown navigate
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      flexDirection: "column",
    } as CSSStyleDeclaration);
    await items[2].trigger("keydown", { key: "ArrowUp" });
    expect(items[1].classes()).toContain("is-active");
    await items[1].trigger("keydown", { key: "ArrowDown" });
    expect(items[2].classes()).toContain("is-active");
    wrapper.unmount();
  });

  it("skips containers marked data-vd-flex-deck='manual' and wires nested containers", () => {
    const Nested = defineComponent({
      setup() {
        const root = ref<HTMLElement | null>(null);
        useFlexDeck(root);
        return { root };
      },
      template: `
        <div ref="root">
          <div class="vd-flex-deck" data-vd-flex-deck="manual">
            <div class="vd-flex-deck-item">Manual</div>
          </div>
          <div class="vd-flex-deck">
            <div class="vd-flex-deck-item" tabindex="1" aria-pressed="true">Auto</div>
          </div>
        </div>
      `,
    });
    const wrapper = mount(Nested, { attachTo: document.body });
    const items = wrapper.findAll(".vd-flex-deck-item");
    expect(items[0].attributes("role")).toBeUndefined();
    expect(items[1].attributes("role")).toBe("button");
    expect(items[1].attributes("tabindex")).toBe("1");
    wrapper.unmount();
  });
});
