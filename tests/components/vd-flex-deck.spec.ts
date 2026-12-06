import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdFlexDeck, {
  type FlexDeckItem,
} from "../../src/components/VdFlexDeck.vue";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const ITEMS: FlexDeckItem[] = [
  { id: "first", title: "First", subtitle: "One", icon: "home" },
  { id: "second", title: "Second", subtitle: "Two", icon: "search" },
  { id: "third", title: "Third", subtitle: "Three", icon: "star" },
];

describe("VdFlexDeck", () => {
  it("renders all items and marks the initial active item", () => {
    const wrapper = mount(VdFlexDeck, {
      props: { items: ITEMS, modelValue: 0 },
    });
    const cards = wrapper.findAll(".vd-flex-deck-item");
    expect(cards).toHaveLength(3);
    expect(cards[0].classes()).toContain("is-active");
    expect(cards[0].attributes("aria-pressed")).toBe("true");
    expect(cards[1].attributes("aria-pressed")).toBe("false");
  });

  it("updates active item on click and emits v-model + select", async () => {
    const wrapper = mount(VdFlexDeck, {
      props: { items: ITEMS, modelValue: "first" },
    });
    const cards = wrapper.findAll(".vd-flex-deck-item");
    await cards[2].trigger("click");
    expect(cards[2].classes()).toContain("is-active");
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["third"]);
    expect(wrapper.emitted("select")?.[0]?.[1]).toBe(2);
  });

  it("supports ArrowRight / ArrowLeft / Home / End keyboard navigation", async () => {
    const wrapper = mount(VdFlexDeck, {
      props: { items: ITEMS, modelValue: 0 },
      attachTo: document.body,
    });
    const cards = wrapper.findAll(".vd-flex-deck-item");
    await cards[0].trigger("keydown", { key: "ArrowRight" });
    expect(cards[1].classes()).toContain("is-active");
    await cards[1].trigger("keydown", { key: "End" });
    expect(cards[2].classes()).toContain("is-active");
    await cards[2].trigger("keydown", { key: "Home" });
    expect(cards[0].classes()).toContain("is-active");
    wrapper.unmount();
  });

  it("keeps .vd-flex-deck rules intact: capped max-width centered via margin-inline auto", () => {
    const css = readFileSync(
      resolve(repoRoot, "css/components/flex-deck.css"),
      "utf8",
    );
    // The deck stays capped at its max-width but centers horizontally inside
    // wide containers instead of clinging to the left edge.
    expect(css).toMatch(
      /\.vd-flex-deck\s*\{[^}]*max-width:\s*var\(--vd-flex-deck-max-width\)[^}]*margin-inline:\s*auto[^}]*\}/,
    );
    // The base rule still lays out the horizontal strip.
    expect(css).toMatch(
      /\.vd-flex-deck\s*\{[^}]*display:\s*flex[^}]*flex-direction:\s*row/,
    );
  });
});
