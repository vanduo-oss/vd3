import { describe, expect, it } from "vitest";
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
});
