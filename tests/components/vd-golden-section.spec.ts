import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import VdGoldenSection from "../../src/components/VdGoldenSection.vue";

describe("VdGoldenSection", () => {
  it("renders row variant with 1:1.618 split and wires aria-labelledby", () => {
    const wrapper = mount(VdGoldenSection, {
      props: {
        eyebrow: "01 · ARCHITECTURE",
        title: "Fibonacci Spine",
        tag: ".vd-surface-grid",
        surface: "grid",
      },
      slots: {
        lead: "Golden ratio spacing and motion.",
        default: "<p>Body content</p>",
        actions: '<button type="button">Action</button>',
        aside: '<div class="aside-demo">Demo</div>',
      },
    });

    const root = wrapper.find(
      "section.vd-golden-section.vd-golden-section-row",
    );
    expect(root.exists()).toBe(true);

    const heading = wrapper.find("h3.vd-golden-section-title");
    expect(heading.text()).toBe("Fibonacci Spine");
    expect(root.attributes("aria-labelledby")).toBe(heading.attributes("id"));
    expect(heading.attributes("id")?.startsWith("vd-")).toBe(false);

    expect(
      wrapper.find(".vd-surface.vd-surface-5.vd-surface-grid").exists(),
    ).toBe(true);
    expect(wrapper.find(".vd-parallax.vd-parallax-slow").exists()).toBe(true);

    const grid = wrapper.find(".vd-golden-section-grid");
    expect(grid.classes()).not.toContain("is-reversed");
    expect(grid.classes()).not.toContain("is-single");
    const panels = grid.findAll(":scope > .vd-golden-section-panel");
    expect(panels).toHaveLength(2);
    expect(panels[0].classes()).toContain("vd-golden-section-copy");
    expect(panels[1].classes()).toContain("vd-golden-section-aside");
  });

  it("places aside panel before copy panel when reversed is true", () => {
    const wrapper = mount(VdGoldenSection, {
      props: { reversed: true, title: "Reversed" },
      slots: { aside: "<div>Aside</div>" },
    });

    const grid = wrapper.find(".vd-golden-section-grid");
    expect(grid.classes()).toContain("is-reversed");
    const panels = grid.findAll(":scope > .vd-golden-section-panel");
    expect(panels[0].classes()).toContain("vd-golden-section-aside");
    expect(panels[1].classes()).toContain("vd-golden-section-copy");
  });

  it("renders single-column when aside slot is omitted or variant is tile", () => {
    const rowSingle = mount(VdGoldenSection, {
      props: { title: "Single Row" },
    });
    expect(rowSingle.find(".vd-golden-section-grid").classes()).toContain(
      "is-single",
    );

    const tilePortrait = mount(VdGoldenSection, {
      props: {
        variant: "tile",
        orientation: "portrait",
        surface: "spiral",
        surfaceStep: 8,
        glassStep: 3,
      },
      slots: { default: "Portrait tile" },
    });
    expect(
      tilePortrait.find(".vd-golden-section-tile.is-portrait").exists(),
    ).toBe(true);
    expect(
      tilePortrait.find(".vd-surface.vd-surface-8.vd-surface-spiral").exists(),
    ).toBe(true);
    expect(tilePortrait.find(".vd-glass.vd-glass-3").exists()).toBe(true);

    const tileSquare = mount(VdGoldenSection, {
      props: { variant: "tile", aspect: "square", orientation: "portrait" },
      slots: { default: "Square tile" },
    });
    expect(tileSquare.find(".vd-golden-section-tile.is-square").exists()).toBe(
      true,
    );
    expect(
      tileSquare.find(".vd-golden-section-tile.is-portrait").exists(),
    ).toBe(false);
  });

  it("omits surface and parallax when surface is none or parallax is false", () => {
    const noSurface = mount(VdGoldenSection, {
      props: { surface: "none", title: "Plain" },
    });
    expect(noSurface.find(".vd-golden-section-backdrop").exists()).toBe(false);
    expect(noSurface.find(".vd-parallax").exists()).toBe(false);

    const noParallax = mount(VdGoldenSection, {
      props: { surface: "dots", parallax: false, title: "Static" },
    });
    expect(noParallax.find(".vd-surface-dots").exists()).toBe(true);
    expect(noParallax.find(".vd-parallax").exists()).toBe(false);
  });

  it("skips parallax transform updates under prefers-reduced-motion", () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    try {
      const wrapper = mount(VdGoldenSection, {
        props: { title: "Reduced" },
      });
      const bg = wrapper.find(".vd-golden-section-backdrop")
        .element as HTMLElement;
      expect(bg.style.transform).toBe("");
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });
});
