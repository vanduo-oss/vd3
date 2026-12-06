import { computed, ref, type Component, type ComputedRef } from "vue";
import { resolveBuiltinIcon } from "../icons/builtinIcons";
import { getStoragePrefix, getThemePersistence } from "./useTheme";

export interface IconSvgSpec {
  readonly viewBox?: string;
  /** Trusted inner SVG primitives supplied by a registered icon pack. */
  readonly body: string;
  readonly fill?: "none" | "currentColor";
  readonly stroke?: "none" | "currentColor";
  readonly strokeWidth?: number | string;
}

export interface IconRenderResult {
  readonly tag?: "i" | "span";
  readonly class?: string | string[];
  readonly text?: string;
  readonly svg?: IconSvgSpec;
  readonly component?: Component;
  readonly props?: Record<string, unknown>;
}

export interface IconResolveOptions {
  readonly filled?: boolean;
  readonly bold?: boolean;
}

export interface IconPackDef {
  readonly key: string;
  readonly name: string;
  readonly description?: string;
  readonly previewIcon?: string;
  readonly load?: () => Promise<void> | void;
  readonly resolve: (
    name: string,
    options: IconResolveOptions,
  ) => IconRenderResult | null;
}

export const BUILTIN_ICON_PACK: IconPackDef = {
  key: "vanduo",
  name: "Vanduo Built-in",
  description: "Minimal geometric SVG chrome icons with zero dependencies.",
  previewIcon: "sparkles",
  resolve(name, options) {
    const { body, isFilled } = resolveBuiltinIcon(
      name,
      Boolean(options.filled),
    );
    return {
      svg: {
        viewBox: "0 0 24 24",
        body,
        fill: isFilled ? "currentColor" : "none",
        stroke: isFilled ? "none" : "currentColor",
        strokeWidth: options.bold ? 2.25 : 1.75,
      },
    };
  },
};

const ICON_PACK_STORAGE_SUFFIX = "icon-pack";
const isClient = (): boolean => typeof window !== "undefined";

let activeIconPackOptions: readonly IconPackDef[] = [BUILTIN_ICON_PACK];
let defaultIconPackKey = BUILTIN_ICON_PACK.key;
const activeIconPackKey = ref<string>(BUILTIN_ICON_PACK.key);
const iconPackRevision = ref(0);
const loadedPacks = new Set<string>();
const pendingLoads = new Map<string, Promise<void>>();

const storageKey = (): string =>
  `${getStoragePrefix()}${ICON_PACK_STORAGE_SUFFIX}`;

const readStoredPack = (): string | null => {
  if (!isClient()) return null;
  try {
    return window.localStorage.getItem(storageKey());
  } catch {
    return null;
  }
};

const writeStoredPack = (key: string): void => {
  if (!isClient()) return;
  try {
    window.localStorage.setItem(storageKey(), key);
  } catch {
    /* storage unavailable */
  }
};

const findPack = (key: string): IconPackDef | undefined =>
  activeIconPackOptions.find((pack) => pack.key === key);

const triggerPackLoad = (pack: IconPackDef): void => {
  if (!pack.load || loadedPacks.has(pack.key) || pendingLoads.has(pack.key)) {
    return;
  }
  const result = pack.load();
  if (result && typeof (result as Promise<void>).then === "function") {
    const p = Promise.resolve(result)
      .then(() => {
        loadedPacks.add(pack.key);
        pendingLoads.delete(pack.key);
        iconPackRevision.value += 1;
      })
      .catch(() => {
        pendingLoads.delete(pack.key);
      });
    pendingLoads.set(pack.key, p);
  } else {
    loadedPacks.add(pack.key);
    iconPackRevision.value += 1;
  }
};

export const getIconPackOptions = (): readonly IconPackDef[] =>
  activeIconPackOptions;

export const getDefaultIconPack = (): string => defaultIconPackKey;

export const setDefaultIconPack = (key: string): string => {
  if (findPack(key) || key === BUILTIN_ICON_PACK.key) {
    defaultIconPackKey = key;
    if (!getThemePersistence() || !readStoredPack()) {
      activeIconPackKey.value = key;
      const pack = findPack(key);
      if (pack) triggerPackLoad(pack);
    }
  }
  return defaultIconPackKey;
};

export const setIconPackOptions = (
  packs: readonly IconPackDef[],
): readonly IconPackDef[] => {
  if (!Array.isArray(packs) || packs.length === 0) {
    throw new Error(
      "setIconPackOptions requires a non-empty array of IconPackDef entries",
    );
  }
  for (const pack of packs) {
    if (
      !pack ||
      typeof pack.key !== "string" ||
      pack.key.trim() === "" ||
      typeof pack.name !== "string" ||
      pack.name.trim() === "" ||
      typeof pack.resolve !== "function"
    ) {
      throw new Error(
        "setIconPackOptions entries require key, name, and resolve()",
      );
    }
  }
  activeIconPackOptions = [...packs];
  if (!findPack(defaultIconPackKey)) {
    defaultIconPackKey = packs[0].key;
  }
  const stored = getThemePersistence() ? readStoredPack() : null;
  const target =
    stored && findPack(stored) ? stored : defaultIconPackKey;
  activeIconPackKey.value = target;
  const active = findPack(target);
  if (active) triggerPackLoad(active);
  iconPackRevision.value += 1;
  return activeIconPackOptions;
};

export const setIconPack = (
  key: string,
  options: { persist?: boolean } = {},
): string => {
  const pack = findPack(key);
  if (!pack) return activeIconPackKey.value;
  activeIconPackKey.value = pack.key;
  triggerPackLoad(pack);
  const shouldPersist = options.persist ?? getThemePersistence();
  if (shouldPersist) {
    writeStoredPack(pack.key);
  }
  return activeIconPackKey.value;
};

export const resetIconPack = (
  options: { persist?: boolean } = {},
): string => setIconPack(defaultIconPackKey, options);

export const resolveIcon = (
  name: string,
  options: IconResolveOptions = {},
  packOverride?: string,
): IconRenderResult => {
  // Touch reactive revision so callers inside computed() re-evaluate on async pack load.
  void iconPackRevision.value;
  const targetKey = packOverride ?? activeIconPackKey.value;
  const pack = findPack(targetKey);
  if (pack) {
    triggerPackLoad(pack);
    const resolved = pack.resolve(name, options);
    if (resolved) return resolved;
  }
  return (
    BUILTIN_ICON_PACK.resolve(name, options) ?? {
      svg: { viewBox: "0 0 24 24", body: '<circle cx="12" cy="12" r="8"/>' },
    }
  );
};

export interface IconPackApi {
  readonly activePackKey: ComputedRef<string>;
  readonly activePack: ComputedRef<IconPackDef>;
  readonly packs: ComputedRef<readonly IconPackDef[]>;
  setIconPack: (key: string, options?: { persist?: boolean }) => string;
  resetIconPack: (options?: { persist?: boolean }) => string;
}

export function useIconPack(): IconPackApi {
  if (getThemePersistence()) {
    const stored = readStoredPack();
    if (stored && findPack(stored) && activeIconPackKey.value !== stored) {
      activeIconPackKey.value = stored;
      const pack = findPack(stored);
      if (pack) triggerPackLoad(pack);
    }
  }

  return {
    activePackKey: computed(() => activeIconPackKey.value),
    activePack: computed(
      () => findPack(activeIconPackKey.value) ?? BUILTIN_ICON_PACK,
    ),
    packs: computed(() => {
      void iconPackRevision.value;
      return activeIconPackOptions;
    }),
    setIconPack,
    resetIconPack,
  };
}
