import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { mount, type VueWrapper } from "@vue/test-utils";
import VdThemeCustomizer from "../../src/components/VdThemeCustomizer.vue";
import { setMotion } from "../../src/composables/useMotion";
import {
  FONT_OPTIONS,
  PRIMARY_COLORS,
  setFontOptions,
} from "../../src/composables/useTheme";

/**
 * VdThemeCustomizer is the de-pinia'd promotion of the vd2 donor. It teleports
 * its overlay + panel to <body>, so structural assertions query `document`
 * (not the wrapper). Every control writes through the theme layer, so each test
 * resets the three shared side-effect surfaces: <html> attributes, the
 * `--vd-radius-scale` custom property, and localStorage.
 */

const ROOT_ATTRS = [
  "data-palette",
  "data-primary",
  "data-neutral",
  "data-radius",
  "data-font",
  "data-theme",
  "data-motion",
];

function cleanRoot(): void {
  const root = document.documentElement;
  ROOT_ATTRS.forEach((a) => root.removeAttribute(a));
  root.style.removeProperty("--vd-radius-scale");
  root.style.removeProperty("--vd-font-family-sans");
  root.style.removeProperty("--vd-font-family-base");
  root.style.removeProperty("--vd-font-family-mono");
}

const q = (sel: string): HTMLElement | null =>
  document.querySelector(sel) as HTMLElement | null;

const panel = (): HTMLElement | null => q(".vd-theme-customizer-panel");

/** Resolve after the deferred (setTimeout 0) click-outside attach has run. */
const settle = async (): Promise<void> => {
  await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

let wrapper: VueWrapper | null = null;

function mountCustomizer(
  props: Record<string, unknown> = {},
): VueWrapper<InstanceType<typeof VdThemeCustomizer>> {
  wrapper = mount(VdThemeCustomizer, {
    props,
    attachTo: document.body,
  }) as VueWrapper<InstanceType<typeof VdThemeCustomizer>>;
  return wrapper as VueWrapper<InstanceType<typeof VdThemeCustomizer>>;
}

async function openViaTrigger(w: VueWrapper): Promise<void> {
  await w.get(".vd-theme-customizer-trigger").trigger("click");
  await nextTick();
}

beforeEach(() => {
  window.localStorage.clear();
  setFontOptions(FONT_OPTIONS);
  cleanRoot();
});

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
  document.body.innerHTML = "";
  window.localStorage.clear();
  setFontOptions(FONT_OPTIONS);
  cleanRoot();
  vi.restoreAllMocks();
});

describe("VdThemeCustomizer structure + a11y", () => {
  it("renders the root, paint-roller trigger, teleported overlay + dialog panel", () => {
    const w = mountCustomizer();

    const root = w.get(".vd-theme-customizer");
    expect(root.classes()).not.toContain("is-open");

    const trigger = w.get(".vd-theme-customizer-trigger");
    expect(trigger.attributes("type")).toBe("button");
    expect(trigger.attributes("aria-label")).toBe("Open theme customizer");
    expect(trigger.attributes("aria-expanded")).toBe("false");
    expect(trigger.find("svg.vd-icon").exists()).toBe(true);

    // Teleported to <body> — not inside the wrapper element.
    expect(q(".vd-theme-customizer-overlay")).not.toBeNull();
    const p = panel();
    expect(p).not.toBeNull();
    expect(p!.getAttribute("role")).toBe("dialog");
    expect(p!.getAttribute("aria-label")).toBe("Theme customizer");
    expect(p!.classList.contains("is-open")).toBe(false);
  });

  it("renders every tc-* control section", () => {
    mountCustomizer();
    expect(q(".tc-color-grid")).not.toBeNull();
    expect(document.querySelectorAll(".tc-color-swatch").length).toBe(24);
    expect(q(".tc-neutral-grid")).not.toBeNull();
    expect(document.querySelectorAll(".tc-neutral-swatch").length).toBe(12);
    expect(q(".tc-radius-group")).not.toBeNull();
    expect(document.querySelectorAll(".tc-radius-btn").length).toBe(5);
    expect(q(".tc-font-select")).not.toBeNull();
    expect(document.querySelectorAll(".tc-font-select option").length).toBe(6);
    expect(q(".customizer-reset")).not.toBeNull();
  });
});

describe("VdThemeCustomizer open / close", () => {
  it("toggles open on trigger click and marks aria-expanded + is-open", async () => {
    const w = mountCustomizer();
    await openViaTrigger(w);

    expect(
      w.get(".vd-theme-customizer-trigger").attributes("aria-expanded"),
    ).toBe("true");
    expect(w.get(".vd-theme-customizer").classes()).toContain("is-open");
    expect(panel()!.classList.contains("is-open")).toBe(true);
    expect(
      q(".vd-theme-customizer-overlay")!.classList.contains("is-active"),
    ).toBe(true);
  });

  it("closes on Escape", async () => {
    const w = mountCustomizer();
    await openViaTrigger(w);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();

    expect(panel()!.classList.contains("is-open")).toBe(false);
    expect(
      w.get(".vd-theme-customizer-trigger").attributes("aria-expanded"),
    ).toBe("false");
  });

  it("closes on overlay click", async () => {
    const w = mountCustomizer();
    await openViaTrigger(w);

    q(".vd-theme-customizer-overlay")!.click();
    await nextTick();

    expect(panel()!.classList.contains("is-open")).toBe(false);
  });

  it("closes on an outside pointerdown (trigger excluded)", async () => {
    const w = mountCustomizer();
    await openViaTrigger(w);
    await settle();

    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    await nextTick();

    expect(panel()!.classList.contains("is-open")).toBe(false);
  });

  it("opens on the vd:open-customizer window event", async () => {
    mountCustomizer();
    window.dispatchEvent(new Event("vd:open-customizer"));
    await nextTick();
    expect(panel()!.classList.contains("is-open")).toBe(true);
  });

  it("exposes open / close / toggle", async () => {
    const w = mountCustomizer();
    const vm = w.vm as unknown as {
      open: () => void;
      close: () => void;
      toggle: () => void;
    };

    vm.open();
    await nextTick();
    expect(panel()!.classList.contains("is-open")).toBe(true);

    vm.toggle();
    await nextTick();
    expect(panel()!.classList.contains("is-open")).toBe(false);
  });
});

describe("VdThemeCustomizer controls write through the theme layer", () => {
  it("a primary swatch sets data-primary, persists, and marks is-active", async () => {
    mountCustomizer();
    const swatch = q('.tc-color-swatch[data-color="blue"]')!;
    swatch.click();
    await nextTick();

    expect(document.documentElement.getAttribute("data-primary")).toBe("blue");
    expect(window.localStorage.getItem("vanduo-primary-color")).toBe("blue");
    expect(swatch.classList.contains("is-active")).toBe(true);
  });

  it("a neutral swatch sets data-neutral and persists", async () => {
    mountCustomizer();
    const swatch = q('.tc-neutral-swatch[data-neutral="zinc"]')!;
    swatch.click();
    await nextTick();

    expect(document.documentElement.getAttribute("data-neutral")).toBe("zinc");
    expect(window.localStorage.getItem("vanduo-neutral-color")).toBe("zinc");
    expect(swatch.classList.contains("is-active")).toBe(true);
  });

  it("a radius button sets data-radius, --vd-radius-scale, and persists", async () => {
    mountCustomizer();
    const btn = q('.tc-radius-btn[data-radius="0.125"]')!;
    btn.click();
    await nextTick();

    const root = document.documentElement;
    expect(root.getAttribute("data-radius")).toBe("0.125");
    expect(root.style.getPropertyValue("--vd-radius-scale")).toBe("0.125");
    expect(window.localStorage.getItem("vanduo-radius")).toBe("0.125");
    expect(btn.classList.contains("is-active")).toBe(true);
  });

  it("the font select absorbs font-switcher: sets data-font including system", async () => {
    mountCustomizer();
    const select = q(".tc-font-select") as HTMLSelectElement;

    select.value = "lato";
    select.dispatchEvent(new Event("change"));
    await nextTick();
    expect(document.documentElement.getAttribute("data-font")).toBe("lato");
    expect(window.localStorage.getItem("vanduo-font-preference")).toBe("lato");

    select.value = "system";
    select.dispatchEvent(new Event("change"));
    await nextTick();
    expect(document.documentElement.getAttribute("data-font")).toBe("system");
    expect(window.localStorage.getItem("vanduo-font-preference")).toBe(
      "system",
    );
  });

  it("reset restores the defaults (radius, font, storage)", async () => {
    mountCustomizer();
    q('.tc-radius-btn[data-radius="0.125"]')!.click();
    q(".tc-font-select") &&
      ((): void => {
        const s = q(".tc-font-select") as HTMLSelectElement;
        s.value = "lato";
        s.dispatchEvent(new Event("change"));
      })();
    await nextTick();

    q(".customizer-reset")!.click();
    await nextTick();

    const root = document.documentElement;
    expect(root.getAttribute("data-radius")).toBe("0.5"); // DEFAULTS.RADIUS
    expect(root.getAttribute("data-font")).toBe("ubuntu"); // DEFAULTS.FONT
    expect(window.localStorage.getItem("vanduo-radius")).toBe("0.5");
    expect(window.localStorage.getItem("vanduo-font-preference")).toBe(
      "ubuntu",
    );
  });
});

describe("VdThemeCustomizer show-palette prop", () => {
  it("omits the palette section when only one built-in palette is registered", () => {
    mountCustomizer();
    expect(q(".tc-palette-group")).toBeNull();
  });

  it("renders the palette section when multiple palettes are provided and hides when show-palette is false", async () => {
    mountCustomizer({
      palettes: [
        { key: "fibonacci", name: "Fibonacci", description: "Default" },
        { key: "custom", name: "Custom", description: "External" },
      ],
    });
    expect(q(".tc-palette-group")).not.toBeNull();
    expect(document.querySelectorAll(".tc-palette-btn").length).toBe(2);

    const fib = q('.tc-palette-btn[data-palette="fibonacci"]')!;
    fib.click();
    await nextTick();
    expect(document.documentElement.getAttribute("data-palette")).toBe(
      "fibonacci",
    );
    expect(window.localStorage.getItem("vanduo-palette")).toBe("fibonacci");
    expect(fib.classList.contains("is-active")).toBe(true);
  });

  it("omits the palette section when show-palette is false", () => {
    mountCustomizer({
      showPalette: false,
      palettes: [
        { key: "fibonacci", name: "Fibonacci", description: "Default" },
        { key: "custom", name: "Custom", description: "External" },
      ],
    });
    expect(q(".tc-palette-group")).toBeNull();
    // Other sections still render.
    expect(q(".tc-color-grid")).not.toBeNull();
  });
});

describe("VdThemeCustomizer motion control", () => {
  it("renders the motion section by default with auto/full/reduce/off", async () => {
    mountCustomizer();
    expect(q(".tc-motion-group")).not.toBeNull();
    const btns = document.querySelectorAll(".tc-motion-btn");
    expect(btns.length).toBe(4);

    const reduceBtn = q('.tc-motion-btn[data-motion="reduce"]')!;
    reduceBtn.click();
    await nextTick();
    expect(document.documentElement.getAttribute("data-motion")).toBe("reduce");
    expect(window.localStorage.getItem("vanduo-motion")).toBe("reduce");
    expect(reduceBtn.classList.contains("is-active")).toBe(true);

    const offBtn = q('.tc-motion-btn[data-motion="off"]')!;
    offBtn.click();
    await nextTick();
    expect(document.documentElement.getAttribute("data-motion")).toBe("off");
    expect(window.localStorage.getItem("vanduo-motion")).toBe("off");
    expect(offBtn.classList.contains("is-active")).toBe(true);

    const autoBtn = q('.tc-motion-btn[data-motion="auto"]')!;
    autoBtn.click();
    await nextTick();
    expect(document.documentElement.getAttribute("data-motion")).toBeNull();
    expect(window.localStorage.getItem("vanduo-motion")).toBeNull();
    expect(autoBtn.classList.contains("is-active")).toBe(true);
  });

  it("omits the motion section when show-motion is false", () => {
    mountCustomizer({ showMotion: false });
    expect(q(".tc-motion-group")).toBeNull();
  });
});

describe("VdThemeCustomizer lifecycle cleanup", () => {
  it("removes its window listeners on unmount", () => {
    const spy = vi.spyOn(window, "removeEventListener");
    const w = mountCustomizer();
    w.unmount();
    wrapper = null;

    const events = spy.mock.calls.map((c) => c[0]);
    expect(events).toContain("keydown");
    expect(events).toContain("vd:open-customizer");
    expect(events).toContain("resize");
  });

  it("removes the fan's scroll listener on unmount", () => {
    const spy = vi.spyOn(window, "removeEventListener");
    const w = mountCustomizer({ variant: "swatches" });
    w.unmount();
    wrapper = null;

    expect(spy.mock.calls.map((c) => c[0])).toContain("scroll");
  });
});

/**
 * Swatches variant — the hinged primary-only fan. Like the panel it teleports
 * to <body>, so structure is queried off `document`. Blade geometry is written
 * as custom properties, which is what the CSS consumes, so the assertions read
 * those rather than a computed transform jsdom would not resolve.
 */
describe("VdThemeCustomizer swatches variant", () => {
  const fan = (): HTMLElement | null => q(".vd-theme-customizer-fan");
  const blades = (): HTMLElement[] =>
    Array.from(document.querySelectorAll<HTMLElement>(".tc-fan-item"));

  it("fans the restricted swatch set in PRIMARY_COLORS order", async () => {
    const w = mountCustomizer({
      variant: "swatches",
      // Reversed against PRIMARY_COLORS (teal precedes blue there), plus a key
      // that does not exist.
      swatches: ["blue", "teal", "nope"],
    });
    await openViaTrigger(w);

    const list = fan()!;
    expect(list.getAttribute("role")).toBe("listbox");
    expect(list.getAttribute("aria-label")).toBe("Primary color");
    expect(list.classList.contains("is-open")).toBe(true);

    // Unknown keys dropped; survivors follow PRIMARY_COLORS, not prop order.
    expect(blades().map((b) => b.dataset.color)).toEqual(["teal", "blue"]);
    // The panel presentation is not rendered at all.
    expect(panel()).toBeNull();
  });

  it("uses the swatches trigger icon and offers every hue when unrestricted", () => {
    const w = mountCustomizer({ variant: "swatches" });

    expect(w.find(".vd-theme-customizer-trigger svg.vd-icon").exists()).toBe(
      true,
    );
    expect(w.get(".vd-theme-customizer-trigger").attributes("aria-label")).toBe(
      "Choose theme color",
    );
    expect(blades().length).toBe(PRIMARY_COLORS.length);
  });

  it("marks blades with option ARIA and tracks the active hue", async () => {
    const w = mountCustomizer({ variant: "swatches", swatches: ["blue"] });
    await openViaTrigger(w);

    const blade = blades()[0]!;
    expect(blade.getAttribute("role")).toBe("option");
    expect(blade.getAttribute("aria-label")).toBe("Blue");
    expect(blade.querySelector(".tc-fan-label")?.textContent).toBe("Blue");

    blade.click();
    await nextTick();
    expect(blade.getAttribute("aria-selected")).toBe("true");
    expect(blade.classList.contains("is-active")).toBe(true);
  });

  it("writes the theme singleton when uncontrolled", async () => {
    const w = mountCustomizer({ variant: "swatches", swatches: ["pink"] });
    await openViaTrigger(w);

    blades()[0]!.click();
    await nextTick();

    expect(document.documentElement.getAttribute("data-primary")).toBe("pink");
    expect(window.localStorage.getItem("vanduo-primary-color")).toBe("pink");
    // Committing closes the fan.
    expect(fan()!.classList.contains("is-open")).toBe(false);
  });

  it("emits update:primary without touching the singleton when controlled", async () => {
    const w = mountCustomizer({
      variant: "swatches",
      swatches: ["blue", "teal"],
      primary: "blue",
    });
    await openViaTrigger(w);

    // The singleton stamps <html> with its own default on mount, so the proof
    // that we stayed out of it is that the click leaves that value alone.
    const before = document.documentElement.getAttribute("data-primary");
    const teal = blades().find((b) => b.dataset.color === "teal")!;
    teal.click();
    await nextTick();

    expect(w.emitted("update:primary")?.at(-1)).toEqual(["teal"]);
    // The parent owns persistence — nothing was written on our behalf.
    expect(window.localStorage.getItem("vanduo-primary-color")).toBeNull();
    expect(document.documentElement.getAttribute("data-primary")).toBe(before);
    // And the active blade still reflects the prop, not the click.
    expect(teal.getAttribute("aria-selected")).toBe("false");
  });

  it("previews on hover and restores the opening hue on cancel", async () => {
    const root = document.documentElement;
    const w = mountCustomizer({
      variant: "swatches",
      swatches: ["blue", "pink"],
    });

    // Establish a committed starting hue, then reopen.
    await openViaTrigger(w);
    blades()
      .find((b) => b.dataset.color === "blue")!
      .click();
    await nextTick();
    expect(root.getAttribute("data-primary")).toBe("blue");

    await openViaTrigger(w);
    const pink = blades().find((b) => b.dataset.color === "pink")!;
    pink.dispatchEvent(new MouseEvent("mouseenter"));
    await nextTick();
    expect(root.getAttribute("data-primary")).toBe("pink");
    expect(pink.classList.contains("is-hovered")).toBe(true);

    // Leaving the fan entirely is a cancel.
    fan()!.dispatchEvent(new MouseEvent("mouseleave"));
    await nextTick();
    expect(root.getAttribute("data-primary")).toBe("blue");
  });

  it("does not preview when preview is false", async () => {
    const w = mountCustomizer({
      variant: "swatches",
      swatches: ["blue", "pink"],
      preview: false,
    });
    await openViaTrigger(w);

    const before = document.documentElement.getAttribute("data-primary");
    const pink = blades().find((b) => b.dataset.color === "pink")!;
    pink.dispatchEvent(new MouseEvent("mouseenter"));
    await nextTick();

    expect(document.documentElement.getAttribute("data-primary")).toBe(before);
    expect(pink.classList.contains("is-hovered")).toBe(false);

    // An explicit pick still commits.
    pink.click();
    await nextTick();
    expect(document.documentElement.getAttribute("data-primary")).toBe("pink");
  });

  it("restores the opening hue when closed by Escape", async () => {
    const root = document.documentElement;
    const w = mountCustomizer({
      variant: "swatches",
      swatches: ["blue", "pink"],
    });

    await openViaTrigger(w);
    blades()
      .find((b) => b.dataset.color === "blue")!
      .click();
    await nextTick();

    await openViaTrigger(w);
    blades()
      .find((b) => b.dataset.color === "pink")!
      .dispatchEvent(new MouseEvent("mouseenter"));
    await nextTick();
    expect(root.getAttribute("data-primary")).toBe("pink");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();

    expect(fan()!.classList.contains("is-open")).toBe(false);
    expect(root.getAttribute("data-primary")).toBe("blue");
  });

  it("closes on an outside pointerdown", async () => {
    const w = mountCustomizer({ variant: "swatches", swatches: ["blue"] });
    await openViaTrigger(w);
    await settle();

    document.body.dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true }),
    );
    await nextTick();

    expect(fan()!.classList.contains("is-open")).toBe(false);
  });

  it("applies the explicit fan direction and re-fits when it changes", async () => {
    const w = mountCustomizer({
      variant: "swatches",
      swatches: ["blue", "teal", "pink"],
      direction: "right",
    });
    await openViaTrigger(w);

    expect(fan()!.classList.contains("fan-right")).toBe(true);

    await w.setProps({ direction: "down" });
    await nextTick();
    expect(fan()!.classList.contains("fan-down")).toBe(true);
    expect(fan()!.classList.contains("fan-right")).toBe(false);
  });

  it("poses blades from hinge custom properties, staggered and stacked", async () => {
    const w = mountCustomizer({
      variant: "swatches",
      swatches: ["blue", "teal", "pink"],
      direction: "up",
    });
    await openViaTrigger(w);

    const [first, middle, last] = blades();

    for (const blade of [first!, middle!, last!]) {
      expect(blade.style.getPropertyValue("--fan-transform-open")).toMatch(
        /^rotate\(-?[\d.]+deg\) translateX\(26px\)$/,
      );
      expect(blade.style.getPropertyValue("--fan-transform-closed")).toContain(
        "scale(0.5)",
      );
    }

    // Open stagger runs outward from the first blade.
    expect(blades().map((b) => b.style.getPropertyValue("--i"))).toEqual([
      "0",
      "1",
      "2",
    ]);
    // Centre blade stacks above its neighbours.
    expect(middle!.style.getPropertyValue("--fan-z")).toBe("3");
    expect(first!.style.getPropertyValue("--fan-z")).toBe("2");
  });

  it("opens on the vd:open-customizer window event", async () => {
    mountCustomizer({ variant: "swatches", swatches: ["blue"] });

    window.dispatchEvent(new Event("vd:open-customizer"));
    await nextTick();

    expect(fan()!.classList.contains("is-open")).toBe(true);
  });
});

describe("VdThemeCustomizer custom fonts", () => {
  const customFonts = [
    { key: "system", name: "System Default" },
    { key: "brand", name: "Brand", family: "Brand Sans, sans-serif" },
  ];

  it("renders the provided font list and applies its family stack", async () => {
    mountCustomizer({ fonts: customFonts });
    expect(document.querySelectorAll(".tc-font-select option")).toHaveLength(2);
    const select = q(".tc-font-select") as HTMLSelectElement;
    select.value = "brand";
    select.dispatchEvent(new Event("change"));
    await nextTick();
    const root = document.documentElement;
    expect(root.getAttribute("data-font")).toBe("brand");
    expect(root.style.getPropertyValue("--vd-font-family-sans")).toBe(
      "Brand Sans, sans-serif",
    );
  });

  it("omits the font section when show-font is false", () => {
    mountCustomizer({ showFont: false });
    expect(q(".tc-font-select")).toBeNull();
    expect(q(".tc-color-grid")).not.toBeNull();
  });

  it("clamps an active font key that is absent from a swapped fonts catalog", async () => {
    const w = mountCustomizer({ fonts: customFonts });
    const select = q(".tc-font-select") as HTMLSelectElement;
    select.value = "brand";
    select.dispatchEvent(new Event("change"));
    await nextTick();
    expect(document.documentElement.getAttribute("data-font")).toBe("brand");

    await w.setProps({
      fonts: [{ key: "alt", name: "Alt Sans", family: "Alt Sans, sans-serif" }],
    });
    await nextTick();
    expect(document.documentElement.getAttribute("data-font")).toBe("alt");
  });
});

describe("fan selection persistence boundary", () => {
  it("reports commits separately from controlled hover/cancel previews", async () => {
    const w = mountCustomizer({ variant: "swatches", primary: "blue" });
    await openViaTrigger(w);
    const red = document.querySelector(
      '.tc-fan-item[data-color="red"]',
    ) as HTMLElement;
    red.dispatchEvent(new MouseEvent("mouseenter"));
    await nextTick();
    expect(w.emitted("update:primary")?.at(-1)).toEqual(["red"]);
    expect(w.emitted("select:primary")).toBeUndefined();
    red.click();
    await nextTick();
    expect(w.emitted("select:primary")).toEqual([["red"]]);
  });
});

describe("VdThemeCustomizer studio variant (Full & Compact + Unified/Split)", () => {
  const studio = (): HTMLElement | null => q(".vd-theme-customizer-studio");
  const rosettePrimaryBlades = (): HTMLElement[] =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        '.vd-color-rosette.is-blade[aria-label="Primary color"] .vd-color-rosette-item',
      ),
    );
  const rosetteNeutralBlades = (): HTMLElement[] =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        '.vd-color-rosette.is-blade[aria-label="Neutral color"] .vd-color-rosette-item',
      ),
    );

  it("defaults to Full mode with 360-degree swatch-blade rosettes, Color System header switches, and mini-demos, and toggles to Compact", async () => {
    const w = mountCustomizer({
      variant: "studio",
      direction: "down",
      favicon: true,
      palettes: [
        { key: "fibonacci", name: "Fibonacci", description: "Default" },
        { key: "custom", name: "Custom", description: "External" },
      ],
    });

    expect(w.find(".vd-theme-customizer-trigger svg.vd-icon").exists()).toBe(
      true,
    );
    expect(w.get(".vd-theme-customizer-trigger").attributes("aria-label")).toBe(
      "Open theme customizer",
    );
    expect(panel()).toBeNull();
    expect(q(".vd-theme-customizer-fan")).toBeNull();

    await openViaTrigger(w);
    const s = studio()!;
    expect(s).not.toBeNull();
    expect(s.getAttribute("role")).toBe("dialog");
    expect(s.classList.contains("is-open")).toBe(true);
    expect(s.classList.contains("size-full")).toBe(true);
    expect(s.classList.contains("fan-down")).toBe(true);
    expect(q(".vd-tc-studio-ghost")).toBeNull();
    expect(q(".vd-tc-studio-surface .tc-studio-inner")).not.toBeNull();
    expect(q(".vd-tc-studio-surface")).not.toBeNull();

    // Palette toggle lives inside the Color System section, not the modal header
    expect(q(".tc-studio-header [data-palette]")).toBeNull();
    expect(q(".tc-studio-section-colors [data-palette]")).not.toBeNull();
    expect(
      q('.tc-studio-section-colors [data-primary-mode="unified"]'),
    ).not.toBeNull();

    // Full-mode 360-degree golden-ratio flared-bulb SVG swatch rosettes + upright left-hemisphere labels
    expect(rosettePrimaryBlades().length).toBe(24);
    expect(rosetteNeutralBlades().length).toBe(12);
    expect(
      rosettePrimaryBlades().every(
        (b) => b.querySelector("svg.vd-color-rosette-shape path") !== null,
      ),
    ).toBe(true);
    expect(
      rosetteNeutralBlades().every(
        (b) =>
          b.querySelector("svg.vd-color-rosette-shape path") !== null &&
          b.style.getPropertyValue("--tc-neutral-light") === "",
      ),
    ).toBe(true);
    expect(
      rosettePrimaryBlades().some((b) => b.classList.contains("is-left")),
    ).toBe(true);

    // Rich Full-mode visual mini-demos
    expect(q(".tc-studio-font-sample")).not.toBeNull();
    expect(q(".tc-studio-radius-demo")).not.toBeNull();
    expect(q(".tc-studio-motion-stage")).not.toBeNull();

    // Favicon synced
    expect(
      document.head.querySelector('link[rel="icon"]')?.getAttribute("href"),
    ).toMatch(/^data:image\/svg\+xml/);

    // Switch to Compact mode via header toggle
    q('[data-studio-size="compact"]')!.click();
    await nextTick();
    expect(s.classList.contains("size-compact")).toBe(true);
    expect(w.emitted("update:studioSize")?.at(-1)).toEqual(["compact"]);
    expect(
      document.querySelectorAll(
        '.vd-color-rosette.is-dot[aria-label="Primary color"] .vd-color-rosette-item',
      ).length,
    ).toBe(24);
    expect(
      document.querySelectorAll(
        '.vd-color-rosette.is-dot[aria-label="Neutral color"] .vd-color-rosette-item',
      ).length,
    ).toBe(12);
  });

  it("writes all 5 controls, Unified | Split scope, and palette without auto-closing and emits select:* hooks", async () => {
    const w = mountCustomizer({
      variant: "studio",
      palettes: [
        { key: "fibonacci", name: "Fibonacci", description: "Default" },
        { key: "custom", name: "Custom", description: "External" },
      ],
    });
    await openViaTrigger(w);
    const root = document.documentElement;

    // 1. Vivid primary rosette blade (crimson)
    const crimson = rosettePrimaryBlades().find(
      (b) => b.dataset.color === "crimson",
    )!;
    crimson.click();
    await nextTick();
    expect(root.getAttribute("data-primary")).toBe("crimson");
    expect(w.emitted("select:primary")?.at(-1)).toEqual(["crimson"]);
    expect(studio()!.classList.contains("is-open")).toBe(true);

    // Unified -> Split primary mode toggle reveals Sun/Moon pair readout
    q('.tc-studio-section-colors [data-primary-mode="split"]')!.click();
    await nextTick();
    expect(w.emitted("select:primaryMode")?.at(-1)).toEqual(["split"]);
    expect(q("[data-split-readout]")).not.toBeNull();

    // 2. Neutral rosette blade (obsidian)
    const obsidian = rosetteNeutralBlades().find(
      (b) => b.dataset.value === "obsidian",
    )!;
    obsidian.click();
    await nextTick();
    expect(root.getAttribute("data-neutral")).toBe("obsidian");
    expect(w.emitted("select:neutral")?.at(-1)).toEqual(["obsidian"]);

    // 3. Typography "Aa" specimen card
    const monoCard = q(
      '.tc-studio-cards-font .vd-tc-studio-card[data-font-option="jetbrains-mono"]',
    )!;
    expect(monoCard.querySelector(".tc-studio-card-aa")?.textContent).toBe(
      "Aa",
    );
    monoCard.click();
    await nextTick();
    expect(root.getAttribute("data-font")).toBe("jetbrains-mono");
    expect(w.emitted("select:font")?.at(-1)).toEqual(["jetbrains-mono"]);

    // 4. Border radius card
    const radiusCard = q(
      '.tc-studio-cards-radius .vd-tc-studio-card[data-radius="0.25"]',
    )!;
    radiusCard.click();
    await nextTick();
    expect(root.getAttribute("data-radius")).toBe("0.25");
    expect(w.emitted("select:radius")?.at(-1)).toEqual(["0.25"]);

    // 5. Motion stepped slider
    const fullStop = q('.vd-tc-studio-slider [data-motion="full"]')!;
    fullStop.click();
    await nextTick();
    expect(root.getAttribute("data-motion")).toBe("full");
    expect(w.emitted("select:motion")?.at(-1)).toEqual(["full"]);

    // Palette pill & Reset
    const fibBtn = q('.tc-studio-section-colors [data-palette="fibonacci"]')!;
    fibBtn.click();
    await nextTick();
    expect(root.getAttribute("data-palette")).toBe("fibonacci");
    expect(w.emitted("select:palette")?.at(-1)).toEqual(["fibonacci"]);

    q("[data-studio-reset]")!.click();
    await nextTick();
    expect(w.emitted("reset")?.length).toBe(1);
    expect(root.getAttribute("data-radius")).toBe("0.5");
    expect(root.getAttribute("data-motion")).toBeNull();
  });

  it("supports hover preview on the primary rosette and restores uncommitted hover on leave", async () => {
    const w = mountCustomizer({ variant: "studio" });
    await openViaTrigger(w);
    const root = document.documentElement;

    rosettePrimaryBlades()
      .find((b) => b.dataset.color === "cobalt")!
      .click();
    await nextTick();
    expect(root.getAttribute("data-primary")).toBe("cobalt");

    const deepPurple = rosettePrimaryBlades().find(
      (b) => b.dataset.color === "deep-purple",
    )!;
    deepPurple.dispatchEvent(new MouseEvent("mouseenter"));
    await nextTick();
    expect(root.getAttribute("data-primary")).toBe("deep-purple");

    const wheel = q('[aria-label="Primary color"]')!;
    wheel.dispatchEvent(new MouseEvent("mouseleave"));
    await nextTick();
    expect(root.getAttribute("data-primary")).toBe("cobalt");
  });

  it("previews a neutral rosette on hover, restores on leave, and commits on click", async () => {
    const w = mountCustomizer({ variant: "studio" });
    await openViaTrigger(w);
    const root = document.documentElement;

    const slate = rosetteNeutralBlades().find(
      (b) => b.dataset.value === "slate",
    )!;
    slate.click();
    await nextTick();
    expect(root.getAttribute("data-neutral")).toBe("slate");
    expect(w.emitted("select:neutral")?.at(-1)).toEqual(["slate"]);

    const obsidian = rosetteNeutralBlades().find(
      (b) => b.dataset.value === "obsidian",
    )!;
    const selectsBeforeHover = w.emitted("select:neutral")?.length ?? 0;
    obsidian.dispatchEvent(new MouseEvent("mouseenter"));
    await nextTick();
    expect(root.getAttribute("data-neutral")).toBe("obsidian");
    expect(w.emitted("select:neutral")?.length).toBe(selectsBeforeHover);

    q('[aria-label="Neutral color"]')!.dispatchEvent(
      new MouseEvent("mouseleave"),
    );
    await nextTick();
    expect(root.getAttribute("data-neutral")).toBe("slate");
    expect(window.localStorage.getItem("vanduo-neutral-color")).toBe("slate");

    obsidian.click();
    await nextTick();
    expect(root.getAttribute("data-neutral")).toBe("obsidian");
    expect(w.emitted("select:neutral")?.at(-1)).toEqual(["obsidian"]);
    expect(window.localStorage.getItem("vanduo-neutral-color")).toBe(
      "obsidian",
    );
  });

  it("emits update:neutral for a controlled studio without writing the singleton", async () => {
    const w = mountCustomizer({ variant: "studio", neutral: "slate" });
    await openViaTrigger(w);
    const before = document.documentElement.getAttribute("data-neutral");

    const obsidian = rosetteNeutralBlades().find(
      (b) => b.dataset.value === "obsidian",
    )!;
    obsidian.dispatchEvent(new MouseEvent("mouseenter"));
    await nextTick();
    expect(w.emitted("update:neutral")?.at(-1)).toEqual(["obsidian"]);
    expect(w.emitted("select:neutral")).toBeUndefined();
    expect(document.documentElement.getAttribute("data-neutral")).toBe(before);
    expect(window.localStorage.getItem("vanduo-neutral-color")).toBeNull();

    q('[aria-label="Neutral color"]')!.dispatchEvent(
      new MouseEvent("mouseleave"),
    );
    await nextTick();
    expect(w.emitted("update:neutral")?.at(-1)).toEqual(["slate"]);

    obsidian.click();
    await nextTick();
    expect(w.emitted("select:neutral")?.at(-1)).toEqual(["obsidian"]);
    expect(w.emitted("update:neutral")?.at(-1)).toEqual(["obsidian"]);
    expect(window.localStorage.getItem("vanduo-neutral-color")).toBeNull();
    expect(document.documentElement.getAttribute("data-neutral")).toBe(before);
  });

  it("navigates circular rosettes with keyboard arrow keys and closes on Escape / close button", async () => {
    const w = mountCustomizer({
      variant: "studio",
      swatches: ["crimson", "gold", "cobalt"],
    });
    await openViaTrigger(w);

    const crimson = rosettePrimaryBlades()[0]!;
    crimson.click();
    await nextTick();

    const wheel = q('[aria-label="Primary color"]')!;
    wheel.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
    );
    await nextTick();
    expect(document.documentElement.getAttribute("data-primary")).toBe(
      "cobalt",
    );

    q("[data-studio-close]")!.click();
    await nextTick();
    expect(studio()!.classList.contains("is-open")).toBe(false);

    await openViaTrigger(w);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();
    expect(studio()!.classList.contains("is-open")).toBe(false);
  });

  it("drives surface + backdrop on one WAAPI timeline across all 5 sequences and Fibonacci speeds", async () => {
    interface FakeAnim {
      el: Element;
      keyframes: Keyframe[];
      options: KeyframeAnimationOptions;
      playState: AnimationPlayState;
      reversed: number;
      cancelled: boolean;
      finished: Promise<Animation>;
      resolve: () => void;
      reverse: () => void;
      cancel: () => void;
    }
    const anims: FakeAnim[] = [];
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = function (
      keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
      options?: number | KeyframeAnimationOptions,
    ): Animation {
      let resolve!: () => void;
      const finished = new Promise<Animation>((r) => {
        resolve = () => {
          rec.playState = "finished";
          r(rec as unknown as Animation);
        };
      });
      const rec: FakeAnim = {
        el: this,
        keyframes: (keyframes as Keyframe[]) ?? [],
        options: typeof options === "object" ? options : { duration: options },
        playState: "running",
        reversed: 0,
        cancelled: false,
        finished,
        resolve,
        reverse() {
          rec.reversed += 1;
        },
        cancel() {
          rec.cancelled = true;
          rec.playState = "idle";
        },
      };
      anims.push(rec);
      return rec as unknown as Animation;
    };

    try {
      const sequences = ["spring", "scale", "hinge", "wipe", "rise"] as const;
      for (const seq of sequences) {
        anims.length = 0;
        const w = mountCustomizer({
          variant: "studio",
          direction: "down",
          studioMotion: seq,
          studioMotionSpeed: 3,
        });
        await openViaTrigger(w);

        expect(studio()!.classList.contains(`motion-${seq}`)).toBe(true);
        expect(studio()!.classList.contains("phase-unfolding")).toBe(true);
        // Surface + backdrop run on the exact same scaled duration (3x).
        expect(anims.length).toBe(2);
        expect(anims[0]!.options.duration).toBe(anims[1]!.options.duration);

        anims.forEach((a) => a.resolve());
        await Promise.resolve();
        await nextTick();
        await nextTick();
        expect(studio()!.classList.contains("phase-morphed")).toBe(true);

        w.unmount();
        wrapper = null;
      }
    } finally {
      Element.prototype.animate = origAnimate;
    }
  });

  it("keeps rosette hubs centered by declaring the rosette hub after the base hub", () => {
    const css = readFileSync(
      resolve(process.cwd(), "css", "components", "color-rosette.css"),
      "utf8",
    );
    const base = css.indexOf(".vd-color-rosette-hub {");
    const rosette = css.indexOf(
      ".vd-color-rosette.is-blade .vd-color-rosette-hub {",
    );
    expect(base).toBeGreaterThan(-1);
    expect(rosette).toBeGreaterThan(base);
    const studio = readFileSync(
      resolve(process.cwd(), "css", "components", "theme-customizer.css"),
      "utf8",
    );
    expect(studio).not.toContain("vd-tc-studio-ghost");
  });

  it("aligns Full and Compact surface edges flush with horizontal and vertical host dock ending lines", async () => {
    const origInnerW = window.innerWidth;
    const origInnerH = window.innerHeight;
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 1440,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 900,
    });

    const makeRect = (
      left: number,
      top: number,
      width: number,
      height: number,
    ): DOMRect =>
      ({
        x: left,
        y: top,
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        toJSON: () => ({}),
      }) as DOMRect;

    try {
      document.documentElement.setAttribute("data-motion", "off");
      const dockEl = document.createElement("nav");
      dockEl.className = "vd-dock";
      document.body.appendChild(dockEl);

      // 1. Horizontal top dock with right-side trigger -> surfaceLeft === bar.right - width
      let barRect = makeRect(80, 16, 1280, 56); // right = 1360, bottom = 72
      let triggerRect = makeRect(1300, 24, 40, 40);
      vi.spyOn(dockEl, "getBoundingClientRect").mockImplementation(
        () => barRect,
      );

      wrapper = mount(VdThemeCustomizer, {
        props: { variant: "studio", direction: "auto" },
        attachTo: dockEl,
      }) as VueWrapper<InstanceType<typeof VdThemeCustomizer>>;

      const triggerEl = wrapper.get(".vd-theme-customizer-trigger")
        .element as HTMLElement;
      vi.spyOn(triggerEl, "getBoundingClientRect").mockImplementation(
        () => triggerRect,
      );

      await openViaTrigger(wrapper);
      const studioEl = studio()!;
      expect(studioEl.classList.contains("fan-down")).toBe(true);
      // Full width = 74 * 16 = 1184 -> 1360 - 1184 = 176; top = 72 + 12 = 84
      expect(studioEl.style.getPropertyValue("--tc-surface-left")).toBe(
        "176.00px",
      );
      expect(studioEl.style.getPropertyValue("--tc-surface-top")).toBe(
        "84.00px",
      );

      // Compact width = 28 * 16 = 448 -> 1360 - 448 = 912 (still flush with bar.right)
      q('[data-studio-size="compact"]')!.click();
      await nextTick();
      expect(studioEl.style.getPropertyValue("--tc-surface-left")).toBe(
        "912.00px",
      );

      // Switch back to Full and test left-half trigger on horizontal dock -> surfaceLeft === bar.left (80)
      q('[data-studio-size="full"]')!.click();
      await nextTick();
      triggerRect = makeRect(100, 24, 40, 40);
      window.dispatchEvent(new Event("resize"));
      await nextTick();
      expect(studioEl.style.getPropertyValue("--tc-surface-left")).toBe(
        "80.00px",
      );

      // 2. Vertical right dock with upper-half trigger -> surfaceTop === bar.top
      barRect = makeRect(1354, 48, 70, 804); // left = 1354, top = 48, bottom = 852
      triggerRect = makeRect(1369, 64, 40, 40); // cy = 84 (upper half of 48..852)
      window.dispatchEvent(new Event("resize"));
      await nextTick();
      expect(studioEl.classList.contains("fan-left")).toBe(true);
      // left = 1354 - 1184 - 12 = 158; top = bar.top = 48
      expect(studioEl.style.getPropertyValue("--tc-surface-left")).toBe(
        "158.00px",
      );
      expect(studioEl.style.getPropertyValue("--tc-surface-top")).toBe(
        "48.00px",
      );

      // Lower-half trigger on vertical right dock -> surfaceTop === bar.bottom - measuredHeight
      const surfaceEl = q(".vd-tc-studio-surface")!;
      vi.spyOn(surfaceEl, "getBoundingClientRect").mockImplementation(() =>
        makeRect(158, 48, 1184, 500),
      );
      triggerRect = makeRect(1369, 780, 40, 40); // cy = 800 (lower half)
      window.dispatchEvent(new Event("resize"));
      await nextTick();
      // top = 852 - 500 = 352
      expect(studioEl.style.getPropertyValue("--tc-surface-top")).toBe(
        "352.00px",
      );

      // 3. studioAlign="center" and studioAlign="trigger" on horizontal dock
      barRect = makeRect(80, 16, 1280, 56); // center = 720, right = 1360
      triggerRect = makeRect(1260, 24, 40, 40); // trigger right = 1300
      await wrapper.setProps({ studioAlign: "center" });
      await nextTick();
      // 720 - 1184 / 2 = 128
      expect(studioEl.style.getPropertyValue("--tc-surface-left")).toBe(
        "128.00px",
      );

      await wrapper.setProps({ studioAlign: "trigger" });
      await nextTick();
      // trigger.right - 1184 = 1300 - 1184 = 116
      expect(studioEl.style.getPropertyValue("--tc-surface-left")).toBe(
        "116.00px",
      );

      // 4. Bottom horizontal dock: Compact -> Full stays 12px above bar.top
      await wrapper.setProps({
        studioAlign: "dock-end",
        studioSize: "compact",
      });
      await nextTick();
      barRect = makeRect(80, 810, 1280, 70); // top = 810, right = 1360
      triggerRect = makeRect(1300, 825, 40, 40);
      let surfaceHeight = 420;
      vi.spyOn(surfaceEl, "getBoundingClientRect").mockImplementation(() =>
        makeRect(0, 0, isFull() ? 1184 : 448, surfaceHeight),
      );
      const isFull = () => studioEl.classList.contains("size-full");
      window.dispatchEvent(new Event("resize"));
      await nextTick();
      expect(studioEl.classList.contains("fan-up")).toBe(true);
      expect(studioEl.style.getPropertyValue("--tc-surface-top")).toBe(
        "378.00px",
      );

      surfaceHeight = 680;
      q('[data-studio-size="full"]')!.click();
      await nextTick();
      expect(studioEl.style.getPropertyValue("--tc-surface-top")).toBe(
        "118.00px",
      );
    } finally {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        value: origInnerW,
      });
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: origInnerH,
      });
    }
  });

  it("supports header Light | Dark | System scheme switcher and copyable setThemeDefaults snippet", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const w = mountCustomizer({ variant: "studio" });
    await openViaTrigger(w);

    // Scheme switcher updates theme singleton & emits select:theme
    const darkScheme = q('[data-scheme="dark"]')!;
    darkScheme.click();
    await nextTick();
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(w.emitted("select:theme")?.at(-1)).toEqual(["dark"]);

    // Switch to Split mode and click Copy
    q('[data-primary-mode="split"]')!.click();
    await nextTick();
    const copyBtn = q("[data-studio-copy]")!;
    copyBtn.click();
    await settle();

    const emittedSnippet = w.emitted("copy")?.at(-1)?.[0] as string;
    expect(emittedSnippet).toContain("setThemeDefaults({");
    expect(emittedSnippet).toContain('PRIMARY_MODE: "split"');
    expect(emittedSnippet).toContain('THEME: "dark"');
    expect(writeText).toHaveBeenCalledWith(emittedSnippet);
    expect(copyBtn.classList.contains("is-copied")).toBe(true);

    await new Promise((r) => setTimeout(r, 1600));
    expect(copyBtn.classList.contains("is-copied")).toBe(false);
  });

  it("follows studioSize and favicon prop changes, and drives keyboard, slider, and neutral hover", async () => {
    const fonts = FONT_OPTIONS.map((font, index) =>
      index === 0 ? { ...font, name: `${font.name} Alt` } : { ...font },
    );
    const w = mountCustomizer({
      variant: "studio",
      fonts,
      studioSize: "full",
    });
    await w.setProps({
      fonts: fonts.map((font) => ({ ...font })),
    });
    await openViaTrigger(w);

    await w.setProps({ studioSize: "compact" });
    await nextTick();
    expect(studio()!.classList.contains("size-compact")).toBe(true);

    await w.setProps({ studioSize: "full" });
    await nextTick();
    expect(studio()!.classList.contains("size-full")).toBe(true);

    await w.setProps({ favicon: true });
    await nextTick();
    expect(
      document.head.querySelector('link[rel="icon"]')?.getAttribute("href"),
    ).toMatch(/^data:image\/svg\+xml/);
    await w.setProps({ favicon: false });
    await nextTick();

    const scheme = q('[aria-label="Color scheme"]')!;
    scheme.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    await nextTick();
    expect(w.emitted("select:theme")?.length).toBeGreaterThan(0);

    const fontsGroup = q('[aria-label="Font family"]')!;
    fontsGroup.dispatchEvent(
      new KeyboardEvent("keydown", { key: "End", bubbles: true }),
    );
    await nextTick();
    expect(w.emitted("select:font")?.length).toBeGreaterThan(0);

    const radius = q('[aria-label="Border radius"]')!;
    radius.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Home", bubbles: true }),
    );
    await nextTick();
    expect(document.documentElement.getAttribute("data-radius")).toBe("0");

    const motion = q('[aria-label="Motion"]')!;
    motion.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
    );
    await nextTick();
    expect(w.emitted("select:motion")?.length).toBeGreaterThan(0);

    q('.tc-studio-section-colors [data-primary-mode="unified"]')!.click();
    await nextTick();
    expect(window.localStorage.getItem("vanduo-primary-mode")).toBe("unified");

    const neutral = rosetteNeutralBlades()[0]!;
    neutral.dispatchEvent(new MouseEvent("mouseenter"));
    await nextTick();
    const neutralWheel = q('[aria-label="Neutral color"]')!;
    neutralWheel.dispatchEvent(new MouseEvent("mouseleave"));
    await nextTick();

    const track = q(".vd-tc-studio-slider")!;
    vi.spyOn(track, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 300,
      bottom: 24,
      width: 300,
      height: 24,
      toJSON: () => ({}),
    } as DOMRect);
    track.dispatchEvent(
      new PointerEvent("pointerdown", { clientX: 300, bubbles: true }),
    );
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 0 }));
    window.dispatchEvent(new PointerEvent("pointerup"));
    await nextTick();
    expect(document.documentElement.getAttribute("data-motion")).toBe("off");

    q('[data-studio-size="compact"]')!.click();
    await nextTick();
    const compactNeutral = document.querySelector<HTMLElement>(
      '.vd-color-rosette.is-dot[aria-label="Neutral color"] .vd-color-rosette-item',
    )!;
    compactNeutral.dispatchEvent(new MouseEvent("mouseenter"));
    document
      .querySelector('[aria-label="Neutral color"]')!
      .dispatchEvent(new MouseEvent("mouseleave"));
    await nextTick();
  });

  it("reverses mid-flight on interrupt and closes cleanly into phase-closed", async () => {
    setMotion("auto");
    const anims: {
      playState: AnimationPlayState;
      reversed: number;
      finished: Promise<Animation>;
      resolve: () => void;
      reverse: () => void;
      cancel: () => void;
    }[] = [];
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = function (): Animation {
      let resolve!: () => void;
      const finished = new Promise<Animation>((r) => {
        resolve = () => {
          rec.playState = "finished";
          r(rec as unknown as Animation);
        };
      });
      const rec = {
        playState: "running" as AnimationPlayState,
        reversed: 0,
        finished,
        resolve,
        reverse() {
          rec.reversed += 1;
        },
        cancel() {
          rec.playState = "idle";
        },
      };
      anims.push(rec);
      return rec as unknown as Animation;
    };

    try {
      const w = mountCustomizer({ variant: "studio", direction: "down" });
      await openViaTrigger(w);
      expect(studio()!.classList.contains("phase-unfolding")).toBe(true);
      expect(anims.length).toBe(2);

      // Interrupt mid-open -> reverses existing tracks in place instead of spawning new ones.
      await w.get(".vd-theme-customizer-trigger").trigger("click");
      expect(studio()!.classList.contains("phase-closing")).toBe(true);
      expect(anims.length).toBe(2);
      expect(anims[0]!.reversed).toBe(1);

      anims.forEach((a) => a.resolve());
      await Promise.resolve();
      await nextTick();
      await nextTick();
      expect(studio()!.classList.contains("phase-closed")).toBe(true);
      w.unmount();
      wrapper = null;
    } finally {
      Element.prototype.animate = origAnimate;
    }
  });

  it("supports title, studioGlass, dual-weight swatches trigger, and persistStudioSize", async () => {
    localStorage.clear();
    const w1 = mountCustomizer({
      variant: "studio",
      title: "Brand Customizer",
      studioGlass: "oola-smoke",
      persistStudioSize: true,
    });
    const studioEl = studio()!;
    expect(studioEl.getAttribute("aria-label")).toBe("Brand Customizer");
    expect(q(".tc-studio-title")!.textContent).toBe("Brand Customizer");
    expect(studioEl.classList.contains("glass-oola-smoke")).toBe(true);
    expect(
      w1
        .find(".vd-theme-customizer-trigger svg.tc-trigger-icon-outline")
        .exists(),
    ).toBe(true);
    expect(
      w1.find(".vd-theme-customizer-trigger svg.tc-trigger-icon-fill").exists(),
    ).toBe(true);

    const css = readFileSync(
      resolve(process.cwd(), "css", "components", "theme-customizer.css"),
      "utf8",
    );
    expect(css).toMatch(
      /:root\[data-primary="black"\]\s+\.vd-theme-customizer-studio\.glass-oola-smoke[\s\S]*?--vd-text-on-primary:\s*#090b10/,
    );

    q('[data-studio-size="compact"]')!.click();
    await nextTick();
    expect(localStorage.getItem("vanduo-studio-size")).toBe("compact");
    w1.unmount();
    wrapper = null;

    // Remounting with persistStudioSize restores "compact" from localStorage.
    const w2 = mountCustomizer({
      variant: "studio",
      persistStudioSize: true,
    });
    await nextTick();
    expect(studio()!.getAttribute("aria-label")).toBe("Theme Customizer");
    expect(studio()!.classList.contains("size-compact")).toBe(true);
    w2.unmount();
    wrapper = null;
  });

  it("animates Full <-> Compact transitions using the active studioMotion and studioMotionSpeed", async () => {
    setMotion("auto");
    const anims: {
      el: Element;
      options: KeyframeAnimationOptions;
      finished: Promise<Animation>;
      resolve: () => void;
      cancel: () => void;
    }[] = [];
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = function (
      _kf: Keyframe[] | PropertyIndexedKeyframes | null,
      options?: number | KeyframeAnimationOptions,
    ): Animation {
      let resolve!: () => void;
      const finished = new Promise<Animation>((r) => {
        resolve = () => r(rec as unknown as Animation);
      });
      const rec = {
        el: this,
        options: typeof options === "object" ? options : { duration: options },
        finished,
        resolve,
        cancel() {},
      };
      anims.push(rec);
      return rec as unknown as Animation;
    };

    const origRect = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = function (): DOMRect {
      if (this.classList?.contains("vd-tc-studio-surface")) {
        const full = studio()!.classList.contains("size-full");
        const w = full ? 1184 : 448;
        const h = full ? 680 : 420;
        return {
          x: 0,
          y: 0,
          left: 0,
          top: 0,
          width: w,
          height: h,
          right: w,
          bottom: h,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return origRect.call(this);
    };

    try {
      const w = mountCustomizer({
        variant: "studio",
        studioMotion: "spring",
        studioMotionSpeed: 2,
      });
      await openViaTrigger(w);
      anims.forEach((a) => a.resolve());
      await Promise.resolve();
      await nextTick();
      await nextTick();
      anims.length = 0;

      q('[data-studio-size="compact"]')!.click();
      await nextTick();
      await nextTick();

      // Surface + body + backdrop tracks, scaled by 2x (440 * 2 = 880ms for spring)
      expect(anims.length).toBeGreaterThanOrEqual(2);
      expect(anims[0]!.options.duration).toBe(880);
      expect(String(anims[0]!.options.easing)).toContain("linear(");

      anims.forEach((a) => a.resolve());
      await Promise.resolve();
      await nextTick();
      w.unmount();
      wrapper = null;
    } finally {
      Element.prototype.animate = origAnimate;
      HTMLElement.prototype.getBoundingClientRect = origRect;
    }
  });
});

describe("VdThemeCustomizer panel primary scope and narrow layout", () => {
  it("toggles Unified and Split from the panel and clears pinned panel geometry on a narrow viewport", async () => {
    const origInnerW = window.innerWidth;
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 500,
    });
    try {
      const w = mountCustomizer();
      await openViaTrigger(w);
      window.dispatchEvent(new Event("resize"));
      await nextTick();
      const p = panel()!;
      expect(p.style.top).toBe("");
      expect(p.style.right).toBe("");

      q('.vd-theme-customizer-panel [data-primary-mode="split"]')!.click();
      await nextTick();
      expect(window.localStorage.getItem("vanduo-primary-mode")).toBe("split");
      expect(w.emitted("select:primaryMode")?.at(-1)).toEqual(["split"]);

      q('.vd-theme-customizer-panel [data-primary-mode="unified"]')!.click();
      await nextTick();
      expect(window.localStorage.getItem("vanduo-primary-mode")).toBe(
        "unified",
      );
      expect(w.emitted("select:primaryMode")?.at(-1)).toEqual(["unified"]);
    } finally {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        value: origInnerW,
      });
    }
  });
});
