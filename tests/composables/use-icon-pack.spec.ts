import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BUILTIN_ICON_PACK,
  getDefaultIconPack,
  getIconPackOptions,
  resetIconPack,
  resolveIcon,
  setDefaultIconPack,
  setIconPack,
  setIconPackOptions,
  useIconPack,
  type IconPackDef,
} from "../../src/composables/useIconPack";
import {
  BUILTIN_ICONS,
  resolveBuiltinIcon,
} from "../../src/icons/builtinIcons";
import { setThemePersistence } from "../../src/composables/useTheme";

const CIRCLE_FALLBACK = '<circle cx="12" cy="12" r="8"/>';

describe("useIconPack", () => {
  afterEach(() => {
    setThemePersistence(true);
    setIconPackOptions([BUILTIN_ICON_PACK]);
    setDefaultIconPack("vanduo");
    setIconPack("vanduo", { persist: false });
    window.localStorage.clear();
  });

  it("defaults to BUILTIN_ICON_PACK", () => {
    const api = useIconPack();
    expect(api.activePackKey.value).toBe("vanduo");
    expect(api.packs.value).toHaveLength(1);
    expect(getDefaultIconPack()).toBe("vanduo");
  });

  it("registers custom packs, switches live, and triggers async load() once", async () => {
    const loadSpy = vi.fn().mockResolvedValue(undefined);
    const custom: IconPackDef = {
      key: "demo",
      name: "Demo Pack",
      load: loadSpy,
      resolve: (name) => ({ tag: "i", class: `demo-${name}` }),
    };
    setIconPackOptions([BUILTIN_ICON_PACK, custom]);
    expect(getIconPackOptions()).toHaveLength(2);

    const api = useIconPack();
    api.setIconPack("demo");
    expect(api.activePackKey.value).toBe("demo");
    expect(loadSpy).toHaveBeenCalledTimes(1);

    const resolved = resolveIcon("search");
    expect(resolved.class).toBe("demo-search");

    api.setIconPack("demo");
    expect(loadSpy).toHaveBeenCalledTimes(1);

    api.resetIconPack();
    expect(api.activePackKey.value).toBe("vanduo");
  });

  it("persists icon pack when themePersistence is enabled", () => {
    const custom: IconPackDef = {
      key: "persisted",
      name: "Persisted",
      resolve: () => null,
    };
    setIconPackOptions([BUILTIN_ICON_PACK, custom]);
    setIconPack("persisted");
    expect(window.localStorage.getItem("vanduo-icon-pack")).toBe("persisted");
    resetIconPack();
    expect(window.localStorage.getItem("vanduo-icon-pack")).toBe("vanduo");
  });

  it("validates setIconPackOptions input, handles unknown keys, packOverride, and fallback resolution", async () => {
    expect(() => setIconPackOptions([])).toThrow();
    expect(() =>
      setIconPackOptions([{ key: "", name: "Bad", resolve: () => null }]),
    ).toThrow();

    const syncLoad = vi.fn();
    const failLoad = vi.fn().mockRejectedValue(new Error("network"));
    const syncPack: IconPackDef = {
      key: "sync",
      name: "Sync Pack",
      load: syncLoad,
      resolve: () => null,
    };
    const failPack: IconPackDef = {
      key: "fail",
      name: "Fail Pack",
      load: failLoad,
      resolve: (name) => ({ tag: "span", text: name }),
    };

    setDefaultIconPack("missing-default");
    expect(getDefaultIconPack()).toBe("vanduo");

    setIconPackOptions([syncPack, failPack]);
    expect(getDefaultIconPack()).toBe("sync");
    expect(syncLoad).toHaveBeenCalledTimes(1);

    // Null resolve falls back to BUILTIN_ICON_PACK
    const fallback = resolveIcon("search");
    expect(fallback.svg).toBeDefined();

    // Unknown pack key leaves active pack unchanged
    expect(setIconPack("does-not-exist")).toBe("sync");

    // packOverride resolves with another pack and triggers its load
    const overridden = resolveIcon("home", {}, "fail");
    expect(overridden.text).toBe("home");
    await Promise.resolve();
    expect(failLoad).toHaveBeenCalledTimes(1);

    // useIconPack syncs from localStorage when persisted pack differs from active
    window.localStorage.setItem("vanduo-icon-pack", "fail");
    const api = useIconPack();
    expect(api.activePackKey.value).toBe("fail");
    expect(api.activePack.value.key).toBe("fail");
  });
});

describe("built-in flow/media icons", () => {
  it("defines chevrons-left/right, calendar, play, and pause with distinct non-circle paths", () => {
    const expected: Record<string, string> = {
      "chevrons-left": '<path d="m11 17-5-5 5-5M18 17l-5-5 5-5"/>',
      "chevrons-right": '<path d="m6 17 5-5-5-5M13 17l5-5-5-5"/>',
      calendar:
        '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
      play: '<polygon points="6 4 20 12 6 20 6 4"/>',
      pause:
        '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    };
    const bodies = new Set<string>();
    for (const [name, body] of Object.entries(expected)) {
      expect(BUILTIN_ICONS[name]?.body).toBe(body);
      const resolved = resolveBuiltinIcon(name);
      expect(resolved.body).toBe(body);
      expect(resolved.body).not.toBe(CIRCLE_FALLBACK);
      bodies.add(resolved.body);
    }
    // Every new glyph is visually distinct from the others.
    expect(bodies.size).toBe(Object.keys(expected).length);
  });

  it("resolves the new icons through resolveIcon with the default builtin pack", () => {
    for (const name of [
      "chevrons-left",
      "chevrons-right",
      "calendar",
      "play",
      "pause",
    ]) {
      const resolved = resolveIcon(name);
      expect(resolved.svg).toBeDefined();
      expect(resolved.svg!.body).not.toBe(CIRCLE_FALLBACK);
      expect(resolved.svg!.viewBox).toBe("0 0 24 24");
    }
  });

  it("maps legacy aliases caret-double-left/right and calendar-dots onto the new glyphs", () => {
    expect(resolveBuiltinIcon("caret-double-left").body).toBe(
      resolveBuiltinIcon("chevrons-left").body,
    );
    expect(resolveBuiltinIcon("caret-double-right").body).toBe(
      resolveBuiltinIcon("chevrons-right").body,
    );
    expect(resolveBuiltinIcon("calendar-dots").body).toBe(
      resolveBuiltinIcon("calendar").body,
    );
    expect(resolveIcon("caret-double-left").svg!.body).toBe(
      '<path d="m11 17-5-5 5-5M18 17l-5-5 5-5"/>',
    );
    expect(resolveIcon("calendar-dots").svg!.body).not.toBe(CIRCLE_FALLBACK);
  });

  it("serves filled play/pause variants when filled is requested", () => {
    for (const name of ["play", "pause"]) {
      const outline = resolveBuiltinIcon(name, false);
      const filled = resolveBuiltinIcon(name, true);
      expect(filled.isFilled).toBe(true);
      expect(filled.body).toBe(BUILTIN_ICONS[name]!.filledBody);
      expect(filled.body).toBe(outline.body);

      const viaPack = resolveIcon(name, { filled: true });
      expect(viaPack.svg!.fill).toBe("currentColor");
      expect(viaPack.svg!.body).toBe(BUILTIN_ICONS[name]!.filledBody);
    }
  });
});
