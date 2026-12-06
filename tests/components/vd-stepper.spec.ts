import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { mount } from "@vue/test-utils";
import VdStepper, { type StepperStep } from "../../src/components/VdStepper.vue";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const PLAIN_STEPS: StepperStep[] = [
  { id: "one", label: "One", description: "First step" },
  { id: "two", label: "Two" },
  { id: "three", label: "Three" },
];

const factory = (props: Record<string, unknown> = {}) =>
  mount(VdStepper, {
    props: { steps: PLAIN_STEPS, modelValue: 0, ...props },
  });

const itemEls = (wrapper: ReturnType<typeof factory>) =>
  wrapper.findAll(".vd-stepper-item");

const circleDelay = (
  wrapper: ReturnType<typeof factory>,
  index: number,
): string =>
  (itemEls(wrapper)[index]!.element as HTMLElement).style.getPropertyValue(
    "--vd-stepper-circle-delay",
  );
const railDelay = (
  wrapper: ReturnType<typeof factory>,
  index: number,
): string =>
  (itemEls(wrapper)[index]!.element as HTMLElement).style.getPropertyValue(
    "--vd-stepper-rail-delay",
  );

interface ExposedStepper {
  next(): void;
  prev(): void;
  setStep(index: number): void;
}

describe("VdStepper", () => {
  it("renders role=list with role=listitem steps and aria-current on the active step", () => {
    const wrapper = factory({ modelValue: 1 });
    expect(wrapper.classes()).toContain("vd-stepper");
    expect(wrapper.attributes("role")).toBe("list");

    const els = itemEls(wrapper);
    expect(els).toHaveLength(3);
    els.forEach((el) => expect(el.attributes("role")).toBe("listitem"));
    expect(els[0]!.classes()).toContain("is-completed");
    expect(els[1]!.classes()).toContain("is-active");
    expect(els[1]!.attributes("aria-current")).toBe("step");
    expect(els[0]!.attributes("aria-current")).toBeUndefined();
    expect(els[2]!.attributes("aria-current")).toBeUndefined();
  });

  it("renders check icons for completed steps, numbers for active/pending, warning for error steps, and custom icons", () => {
    const wrapper = mount(VdStepper, {
      props: {
        modelValue: 1,
        steps: [
          { label: "Done" },
          { label: "Current", icon: "home" },
          { label: "Broken", error: true },
        ],
      },
    });
    const els = itemEls(wrapper);

    // Completed: resolved svg check icon from the built-in pack.
    const completedCircle = els[0]!.find(".vd-stepper-circle");
    expect(completedCircle.find("svg.vd-icon-svg").exists()).toBe(true);
    expect(
      completedCircle.find("svg.vd-icon-svg path").attributes("d"),
    ).toBe("M20 6 9 17l-5-5");

    // Active with a custom step icon.
    const activeCircle = els[1]!.find(".vd-stepper-circle");
    expect(els[1]!.classes()).toContain("is-active");
    expect(activeCircle.find("svg.vd-icon-svg").exists()).toBe(true);

    // Error step not yet reached: warning icon + is-error.
    expect(els[2]!.classes()).toContain("is-error");
    expect(els[2]!.find(".vd-stepper-circle svg.vd-icon-svg").exists()).toBe(
      true,
    );

    // Plain active step without icon shows its number.
    const plain = factory({ modelValue: 0 });
    expect(
      itemEls(plain)[0]!.find(".vd-stepper-circle").text(),
    ).toBe("1");
  });

  it("renders the description as a .vd-stepper-description span inside the label", () => {
    const wrapper = factory({ modelValue: 0 });
    const first = itemEls(wrapper)[0]!;
    const desc = first.find(".vd-stepper-label .vd-stepper-description");
    expect(desc.exists()).toBe(true);
    expect(desc.text()).toBe("First step");
    expect(itemEls(wrapper)[1]!.find(".vd-stepper-description").exists()).toBe(
      false,
    );
  });

  it("applies orientation / clickable / animated / variant modifiers", () => {
    const wrapper = factory({
      orientation: "vertical",
      clickable: true,
      animated: true,
      variant: "success",
    });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        "vd-stepper-vertical",
        "vd-stepper-clickable",
        "vd-stepper-animated",
        "vd-stepper-success",
      ]),
    );
    // Clickable steps are keyboard focusable.
    itemEls(wrapper).forEach((el) =>
      expect(el.attributes("tabindex")).toBe("0"),
    );

    const plain = factory();
    expect(plain.classes()).not.toContain("vd-stepper-vertical");
    expect(itemEls(plain)[0]!.attributes("tabindex")).toBeUndefined();
  });

  it("reveals animated steps on mount (jsdom has no IntersectionObserver)", async () => {
    const wrapper = factory({ animated: true });
    await nextTick();
    itemEls(wrapper).forEach((el) => {
      expect(el.classes()).toContain("is-revealed");
      expect(el.attributes("style")).toContain("--vd-stepper-reveal-delay");
    });
    // Non-animated steppers must not get the reveal classes/styles.
    const plain = factory();
    await nextTick();
    itemEls(plain).forEach((el) => {
      expect(el.classes()).not.toContain("is-revealed");
      expect(el.attributes("style") ?? "").not.toContain(
        "--vd-stepper-reveal-delay",
      );
    });
  });

  it("navigates on click when clickable and emits update:modelValue + change", async () => {
    const wrapper = factory({ modelValue: 0, clickable: true });
    await itemEls(wrapper)[2]!.trigger("click");

    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([2]);
    expect(wrapper.emitted("change")?.[0]).toEqual([
      { current: 2, previous: 0, total: 3 },
    ]);
    const els = itemEls(wrapper);
    expect(els[2]!.classes()).toContain("is-active");
    expect(els[0]!.classes()).toContain("is-completed");
    expect(els[1]!.classes()).toContain("is-completed");
  });

  it("ignores clicks when not clickable", async () => {
    const wrapper = factory({ modelValue: 0 });
    await itemEls(wrapper)[2]!.trigger("click");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(itemEls(wrapper)[0]!.classes()).toContain("is-active");
  });

  it("supports Enter/Space and arrow/Home/End keyboard navigation when clickable", async () => {
    const wrapper = factory({ modelValue: 0, clickable: true });
    const els = itemEls(wrapper);

    await els[0]!.trigger("keydown", { key: "ArrowRight" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([1]);

    await itemEls(wrapper)[1]!.trigger("keydown", { key: " " });
    // Space on the already-active step is a no-op (no new emission).
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([1]);

    await itemEls(wrapper)[1]!.trigger("keydown", { key: "End" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([2]);

    await itemEls(wrapper)[2]!.trigger("keydown", { key: "ArrowLeft" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([1]);

    await itemEls(wrapper)[1]!.trigger("keydown", { key: "Home" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([0]);

    await itemEls(wrapper)[0]!.trigger("keydown", { key: "ArrowDown" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([1]);

    await itemEls(wrapper)[1]!.trigger("keydown", { key: "Enter" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([1]);
    expect(wrapper.emitted("change")?.at(-1)).toEqual([
      { current: 1, previous: 0, total: 3 },
    ]);
  });

  it("skips disabled steps for clicks and arrow navigation", async () => {
    const wrapper = mount(VdStepper, {
      props: {
        modelValue: 0,
        clickable: true,
        steps: [
          { label: "A" },
          { label: "B", disabled: true },
          { label: "C" },
        ],
      },
    });

    await itemEls(wrapper)[1]!.trigger("click");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();

    await itemEls(wrapper)[0]!.trigger("keydown", { key: "ArrowRight" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([2]);

    await itemEls(wrapper)[2]!.trigger("keydown", { key: "ArrowLeft" });
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([0]);
  });

  it("starts with zero choreography delays and applies directional delays when modelValue changes", async () => {
    const wrapper = factory({ modelValue: 0 });
    for (let i = 0; i < 3; i++) {
      expect(circleDelay(wrapper, i)).toBe("0ms");
      expect(railDelay(wrapper, i)).toBe("0ms");
    }

    // Forward jump 0 -> 2.
    await wrapper.setProps({ modelValue: 2 });
    expect(wrapper.emitted("change")?.[0]).toEqual([
      { current: 2, previous: 0, total: 3 },
    ]);
    expect(circleDelay(wrapper, 0)).toBe("0ms");
    expect(railDelay(wrapper, 0)).toBe("80ms");
    expect(circleDelay(wrapper, 1)).toBe("160ms");
    expect(railDelay(wrapper, 1)).toBe("240ms");
    expect(circleDelay(wrapper, 2)).toBe("380ms");
    expect(railDelay(wrapper, 2)).toBe("0ms");

    // Backward jump 2 -> 0.
    await wrapper.setProps({ modelValue: 0 });
    expect(wrapper.emitted("change")?.[1]).toEqual([
      { current: 0, previous: 2, total: 3 },
    ]);
    expect(circleDelay(wrapper, 2)).toBe("0ms");
    expect(railDelay(wrapper, 1)).toBe("80ms");
    expect(circleDelay(wrapper, 1)).toBe("160ms");
    expect(railDelay(wrapper, 0)).toBe("240ms");
    expect(circleDelay(wrapper, 0)).toBe("380ms");
  });

  it("clamps out-of-range modelValue to the last step", async () => {
    const wrapper = factory({ modelValue: 0 });
    await wrapper.setProps({ modelValue: 99 });
    expect(itemEls(wrapper)[2]!.classes()).toContain("is-active");
    expect(itemEls(wrapper)[2]!.attributes("aria-current")).toBe("step");
  });

  it("exposes next / prev / setStep", () => {
    const wrapper = factory({ modelValue: 0 });
    const vm = wrapper.vm as unknown as ExposedStepper;

    vm.next();
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([1]);
    vm.setStep(2);
    expect(wrapper.emitted("update:modelValue")?.[1]).toEqual([2]);
    vm.prev();
    expect(wrapper.emitted("update:modelValue")?.[2]).toEqual([1]);
    expect(wrapper.emitted("change")?.[2]).toEqual([
      { current: 1, previous: 2, total: 3 },
    ]);
  });
});

describe("VdStepper stepper.css contract", () => {
  const css = readFileSync(
    resolve(repoRoot, "css/components/stepper.css"),
    "utf8",
  );

  it("unifies the completed progression on primary by default, with a success modifier", () => {
    expect(css).toMatch(
      /--vd-stepper-completed-color:\s*var\(--vd-color-primary,\s*#0d6efd\)/,
    );
    expect(css).toMatch(
      /\.vd-stepper-success\s*\{[^}]*--vd-stepper-completed-color:\s*var\(--vd-color-success,\s*#198754\)/,
    );
    expect(css).toMatch(
      /--vd-stepper-error-color:\s*var\(--vd-color-danger,\s*#dc3545\)/,
    );
  });

  it("builds a two-layer horizontal rail: static ::before track + scaleX ::after fill with a rail delay", () => {
    expect(css).toMatch(/\.vd-stepper-item:not\(:last-child\)::before\s*,/);
    expect(css).toMatch(
      /\.vd-stepper-item:not\(:last-child\)::before\s*\{[^}]*background:\s*var\(--vd-stepper-line-color\)/,
    );
    expect(css).toMatch(
      /\.vd-stepper-item:not\(:last-child\)::after\s*\{[^}]*transform:\s*scaleX\(var\(--vd-stepper-rail-scale,\s*0\)\)/,
    );
    expect(css).toMatch(
      /\.vd-stepper-item:not\(:last-child\)::after\s*\{[^}]*transition-delay:\s*var\(--vd-stepper-rail-delay,\s*0s\)/,
    );
    expect(css).toMatch(
      /\.vd-stepper-item\.is-completed::after\s*\{[^}]*--vd-stepper-rail-scale:\s*1/,
    );
  });

  it("centers the vertical rail under the circle and fills it with scaleY", () => {
    expect(css).toMatch(
      /\.vd-stepper-vertical \.vd-stepper-item:not\(:last-child\)::after\s*\{[^}]*transform:\s*scaleY\(var\(--vd-stepper-rail-scale,\s*0\)\)/,
    );
    expect(css).toMatch(
      /\.vd-stepper-vertical \.vd-stepper-item:not\(:last-child\)::before,\s*\n\s*\.vd-stepper-vertical \.vd-stepper-item:not\(:last-child\)::after\s*\{[^}]*top:\s*calc\(var\(--vd-stepper-circle-size\) \+ 0\.375rem\)/,
    );
    expect(css).toMatch(
      /left:\s*calc\(var\(--vd-stepper-circle-size\) \/ 2 - var\(--vd-stepper-line-width\) \/ 2\)/,
    );
    expect(css).toMatch(
      /\.vd-stepper-vertical \.vd-stepper-item:not\(:last-child\)\s*\{[^}]*padding-bottom:\s*2\.125rem[^}]*min-height:\s*calc\(var\(--vd-stepper-circle-size\) \+ 2\.125rem\)/,
    );
  });

  it("gives pending circles a uniform explicit shade and a circle-delay transition", () => {
    expect(css).toMatch(/\.vd-stepper-circle\s*\{[^}]*flex-shrink:\s*0/);
    expect(css).toMatch(
      /\.vd-stepper-circle\s*\{[^}]*color:\s*var\(--vd-text-secondary\)/,
    );
    expect(css).toMatch(
      /\.vd-stepper-circle\s*\{[^}]*background:\s*var\(--vd-bg-primary\)/,
    );
    expect(css).toMatch(
      /\.vd-stepper-circle\s*\{[^}]*border-color:\s*var\(--vd-stepper-pending-color\)/,
    );
    expect(css).toMatch(
      /\.vd-stepper-circle\s*\{[^}]*transition-delay:\s*var\(--vd-stepper-circle-delay,\s*0s\)/,
    );
  });

  it("uses the interactive circle delay once an animated item is revealed, not the reveal stagger", () => {
    expect(css).toMatch(
      /\.vd-stepper-animated \.vd-stepper-item\.is-revealed \.vd-stepper-circle\s*\{[^}]*transition-delay:\s*var\(--vd-stepper-circle-delay,\s*0s\)/,
    );
  });

  it("stacks the description on its own line, adds a focus ring on the circle, and defines the pop keyframes", () => {
    expect(css).toMatch(
      /\.vd-stepper-description\s*\{[^}]*display:\s*block[^}]*font-size:\s*0\.75rem[^}]*font-weight:\s*400/,
    );
    expect(css).toMatch(
      /\.vd-stepper-item:focus-visible\s*\{[^}]*outline:\s*none/,
    );
    expect(css).toMatch(
      /\.vd-stepper-item:focus-visible \.vd-stepper-circle\s*\{[^}]*outline:\s*2px solid var\(--vd-color-primary\)[^}]*outline-offset:\s*3px/,
    );
    expect(css).toMatch(/@keyframes vd-stepper-pop/);
    expect(css).toMatch(/\.vd-stepper-circle\.vd-stepper-pop/);
  });
});
