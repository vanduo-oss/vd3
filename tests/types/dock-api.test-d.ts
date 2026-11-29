import { describe, expectTypeOf, it } from "vitest";
import type {
  DockGlass,
  DockItemLayout,
  DockOrientation,
  DockPlacement,
  DockRadius,
  DockTint,
  DockTintMode,
  DockVisualPhase,
} from "../../src/composables/useDockOrientation";
import type {
  StudioCustomizerSize,
  SwatchFanDirection,
  SwatchFanDirectionOption,
  ThemeCustomizerVariant,
} from "../../src/types";

describe("dock public API (type lock)", () => {
  it("locks orientation and phase", () => {
    expectTypeOf<DockOrientation>().toEqualTypeOf<"horizontal" | "vertical">();
    expectTypeOf<DockVisualPhase>().toEqualTypeOf<
      "horizontal" | "square" | "vertical"
    >();
    expectTypeOf<DockItemLayout>().toEqualTypeOf<"stack" | "inline" | "auto">();
    expectTypeOf<DockPlacement>().toEqualTypeOf<
      "bottom" | "top" | "left" | "right"
    >();
  });

  it("locks tint, glass, and dock-own radius", () => {
    expectTypeOf<DockTint>().toEqualTypeOf<
      | "crimson"
      | "red"
      | "vermilion"
      | "orange"
      | "gold"
      | "yellow"
      | "green"
      | "forest"
      | "teal"
      | "blue"
      | "cobalt"
      | "violet"
      | "deep-purple"
      | "pink"
    >();
    expectTypeOf<DockGlass>().toEqualTypeOf<1 | 2 | 3 | 5 | 8 | 13 | 21 | 34>();
    expectTypeOf<DockRadius>().toEqualTypeOf<
      "0.5" | "0.75" | "1" | "1.25" | "1.5" | "2" | "9999"
    >();
    expectTypeOf<DockTintMode>().toEqualTypeOf<"surface" | "accent">();
  });

  it("locks the theme customizer variant, studio size, and swatch fan direction", () => {
    expectTypeOf<ThemeCustomizerVariant>().toEqualTypeOf<
      "panel" | "swatches" | "studio"
    >();
    expectTypeOf<StudioCustomizerSize>().toEqualTypeOf<"full" | "compact">();
    expectTypeOf<SwatchFanDirection>().toEqualTypeOf<
      "up" | "down" | "left" | "right"
    >();
    expectTypeOf<SwatchFanDirectionOption>().toEqualTypeOf<
      "auto" | "up" | "down" | "left" | "right"
    >();
  });
});
