import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdGoldenBento from "../../src/components/VdGoldenBento.vue";
import VdGoldenSection from "../../src/components/VdGoldenSection.vue";

describe("VdGoldenBento", () => {
  it("renders cw Fibonacci bento grid and counts slotted tiles including v-for fragments", () => {
    const wrapper = mount({
      components: { VdGoldenBento, VdGoldenSection },
      template: `
        <VdGoldenBento label="Spiral grid">
          <VdGoldenSection
            v-for="n in 6"
            :key="n"
            variant="tile"
            :title="'Tile ' + n"
          />
        </VdGoldenBento>
      `,
    });

    const bento = wrapper.find(".vd-golden-bento");
    expect(bento.exists()).toBe(true);
    expect(bento.classes()).not.toContain("is-ccw");
    expect(bento.attributes("data-count")).toBe("6");
    expect(bento.attributes("aria-label")).toBe("Spiral grid");
    expect(wrapper.findAll(".vd-golden-section-tile")).toHaveLength(6);
  });

  it("supports ccw direction, custom element tag, and explicit count", () => {
    const wrapper = mount(VdGoldenBento, {
      props: { direction: "ccw", as: "section", count: 3 },
      slots: {
        default: "<div>One</div><div>Two</div><div>Three</div>",
      },
    });

    const bento = wrapper.find("section.vd-golden-bento.is-ccw");
    expect(bento.exists()).toBe(true);
    expect(bento.attributes("data-count")).toBe("3");
  });
});
