import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "vue";
import VanduoVue, * as pluginModule from "../src/plugin";
import {
  DEFAULTS,
  DEFAULT_STORAGE_PREFIX,
  FONT_OPTIONS,
  getFontOptions,
  getStoragePrefix,
  getThemeDefaults,
  setFontOptions,
  setStoragePrefix,
  setThemePersistence,
  useThemePreference,
  setThemeDefaults,
} from "../src/composables/useTheme";

/**
 * The plugin's only side effects are applying `storagePrefix` /
 * `themeDefaults` through the module-scope singletons, so every test restores
 * those singletons to the generated baseline afterwards.
 */
afterEach(() => {
  setFontOptions(FONT_OPTIONS);
  setThemeDefaults({ ...DEFAULTS });
  setStoragePrefix(DEFAULT_STORAGE_PREFIX);
  setThemePersistence(true);
  localStorage.clear();
  const root = document.documentElement;
  root.removeAttribute("data-font");
  root.style.removeProperty("--vd-font-family-sans");
  root.style.removeProperty("--vd-font-family-base");
  root.style.removeProperty("--vd-font-family-mono");
});

describe("VanduoVue plugin", () => {
  it("can opt out of automatic theme persistence at bootstrap", () => {
    const app = createApp({ render: () => null });
    app.use(VanduoVue, { themePersistence: false });
    useThemePreference().setFont("lato");
    expect(document.documentElement.getAttribute("data-font")).toBe("lato");
    expect(localStorage.getItem("vanduo-font-preference")).toBeNull();
  });
  it("installs via app.use and applies themeDefaults overrides synchronously", () => {
    const app = createApp({ render: () => null });
    app.use(VanduoVue, {
      themeDefaults: { PRIMARY_DARK: "violet", THEME: "dark" },
    });

    expect(getThemeDefaults().PRIMARY_DARK).toBe("violet");
    expect(getThemeDefaults().THEME).toBe("dark");
    // Keys not in the override retain the generated baseline.
    expect(getThemeDefaults().PALETTE).toBe(DEFAULTS.PALETTE);
    expect(getThemeDefaults().FONT).toBe(DEFAULTS.FONT);
  });

  it("applies storagePrefix on install before themeDefaults", () => {
    const app = createApp({ render: () => null });
    app.use(VanduoVue, {
      storagePrefix: "labs-",
      themeDefaults: { PRIMARY_DARK: "blue" },
    });

    expect(getStoragePrefix()).toBe("labs-");
    expect(getThemeDefaults().PRIMARY_DARK).toBe("blue");
  });

  it("leaves the baseline defaults intact when installed without themeDefaults", () => {
    const app = createApp({ render: () => null });
    app.use(VanduoVue, {});
    expect(getThemeDefaults()).toEqual({ ...DEFAULTS });
    expect(getStoragePrefix()).toBe(DEFAULT_STORAGE_PREFIX);
  });

  it("does not export loadVanduoRuntime (the IIFE runtime loader is gone)", () => {
    const mod = pluginModule as Record<string, unknown>;
    expect(mod.loadVanduoRuntime).toBeUndefined();
    expect(Object.keys(pluginModule)).not.toContain("loadVanduoRuntime");
    expect(
      (VanduoVue as unknown as Record<string, unknown>).loadVanduoRuntime,
    ).toBeUndefined();
  });

  it("installs fontOptions and applies a custom family stack", () => {
    const app = createApp({ render: () => null });
    app.use(VanduoVue, {
      fontOptions: [
        {
          key: "brand",
          name: "Brand",
          family: "Brand Sans, sans-serif",
          mono: "Brand Mono, monospace",
        },
      ],
    });
    expect(getFontOptions()).toEqual([
      {
        key: "brand",
        name: "Brand",
        family: "Brand Sans, sans-serif",
        mono: "Brand Mono, monospace",
      },
    ]);
    useThemePreference().setFont("brand");
    const root = document.documentElement;
    expect(root.getAttribute("data-font")).toBe("brand");
    expect(root.style.getPropertyValue("--vd-font-family-sans")).toBe(
      "Brand Sans, sans-serif",
    );
    expect(root.style.getPropertyValue("--vd-font-family-base")).toBe(
      "Brand Sans, sans-serif",
    );
    expect(root.style.getPropertyValue("--vd-font-family-mono")).toBe(
      "Brand Mono, monospace",
    );
  });

  it("preserves stored motion preference when options.motion is provided", () => {
    localStorage.setItem("vanduo-motion", "reduce");
    const app = createApp({ render: () => null });
    app.use(VanduoVue, { motion: "full" });

    expect(document.documentElement.getAttribute("data-motion")).toBe("reduce");
    expect(localStorage.getItem("vanduo-motion")).toBe("reduce");
    document.documentElement.removeAttribute("data-motion");
  });

  it("applies options.motion without persisting when storage is empty", () => {
    const app = createApp({ render: () => null });
    app.use(VanduoVue, { motion: "reduce" });

    expect(document.documentElement.getAttribute("data-motion")).toBe("reduce");
    expect(localStorage.getItem("vanduo-motion")).toBeNull();
    document.documentElement.removeAttribute("data-motion");
  });

  it("exposes VanduoVue as both the named and default export", () => {
    expect(pluginModule.VanduoVue).toBe(VanduoVue);
    expect(pluginModule.default).toBe(VanduoVue);
  });
});
