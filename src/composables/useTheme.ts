/**
 * Theme model for the vd3 line. Token *data* (palette/neutral/radius/font
 * options + defaults) is generated in-repo by `scripts/build-tokens.mjs` into
 * `src/theme/generated/tokens.data.ts` — the design-system source of truth
 * derived from `tokens/*.tokens.json`. This file keeps only the Vue-side
 * application logic that drives the same `data-*` attributes the vd3 CSS
 * reads. Re-exports the generated data so consumers keep a single import
 * surface (the package root).
 */
import { getCurrentInstance, onBeforeUnmount, onMounted, reactive } from "vue";
import {
  DEFAULTS as CORE_DEFAULTS,
  FONT_OPTIONS,
  NEUTRAL_COLORS,
  PALETTE_OPTIONS,
  PRIMARY_COLORS,
  RADIUS_OPTIONS,
  THEME_MODES,
  tokens,
  type BuiltinPalette,
  type ColorDef,
  type FontDef,
  type MotionModeOption,
  type Palette,
  type PaletteDef,
  type RadiusOption,
  type ThemeMode,
} from "../theme/generated/tokens.data";

export type {
  BuiltinPalette,
  ColorDef,
  FontDef,
  MotionModeOption,
  Palette,
  PaletteDef,
  RadiusOption,
  ThemeMode,
};
export {
  FONT_OPTIONS,
  NEUTRAL_COLORS,
  PALETTE_OPTIONS,
  PRIMARY_COLORS,
  RADIUS_OPTIONS,
  THEME_MODES,
  tokens,
};

/**
 * Primary color scope across Light and Dark themes:
 * - `unified` (default): one chosen primary hue applies across both Light and Dark.
 * - `split`: Light and Dark remember independent primary hues (`light` / `dark`).
 */
export type PrimaryColorMode = "unified" | "split";

export const PRIMARY_COLOR_MODES: readonly PrimaryColorMode[] = [
  "unified",
  "split",
];

const isPrimaryMode = (value: string): value is PrimaryColorMode =>
  value === "unified" || value === "split";

export interface PrimaryScopeState {
  mode: PrimaryColorMode;
  light: string;
  dark: string;
}

export interface ThemeDefaults {
  readonly PALETTE: Palette;
  readonly PRIMARY_MODE: PrimaryColorMode;
  readonly PRIMARY_LIGHT: string;
  readonly PRIMARY_DARK: string;
  readonly NEUTRAL: string;
  readonly RADIUS: RadiusOption;
  readonly FONT: string;
  readonly THEME: ThemeMode;
  readonly MOTION: MotionModeOption;
}

export interface ThemeDefaultsInput extends Partial<ThemeDefaults> {
  /** Optional shorthand fallback for both `PRIMARY_LIGHT` and `PRIMARY_DARK`. */
  readonly PRIMARY?: string;
  /** Optional camelCase alias for `PRIMARY_MODE`. */
  readonly primaryMode?: PrimaryColorMode;
  /** Optional camelCase alias for `PRIMARY_LIGHT`. */
  readonly primaryLight?: string;
  /** Optional camelCase alias for `PRIMARY_DARK`. */
  readonly primaryDark?: string;
}

export const DEFAULTS: ThemeDefaults = {
  ...CORE_DEFAULTS,
  PRIMARY_MODE: "unified",
};

let activeDefaults: ThemeDefaults = { ...DEFAULTS };

export const getDefaultPrimaryMode = (): PrimaryColorMode =>
  activeDefaults.PRIMARY_MODE;

export const setDefaultPrimaryMode = (
  mode: PrimaryColorMode,
): PrimaryColorMode => {
  if (isPrimaryMode(mode)) {
    activeDefaults = { ...activeDefaults, PRIMARY_MODE: mode };
  }
  return activeDefaults.PRIMARY_MODE;
};

let activePaletteOptions: readonly PaletteDef[] = PALETTE_OPTIONS;

export const getPaletteOptions = (): readonly PaletteDef[] =>
  activePaletteOptions;

export const setPaletteOptions = (
  options: readonly PaletteDef[],
): readonly PaletteDef[] => {
  if (options === PALETTE_OPTIONS) {
    activePaletteOptions = PALETTE_OPTIONS;
    return activePaletteOptions;
  }
  if (!Array.isArray(options) || options.length === 0) {
    throw new Error(
      "setPaletteOptions requires a non-empty array of palette definitions",
    );
  }
  const normalized: PaletteDef[] = [];
  for (const palette of options) {
    if (
      !palette ||
      typeof palette.key !== "string" ||
      palette.key.trim() === "" ||
      typeof palette.name !== "string" ||
      palette.name.trim() === ""
    ) {
      throw new Error(
        "setPaletteOptions entries require non-empty string key and name",
      );
    }
    normalized.push({
      key: palette.key,
      name: palette.name,
      description:
        typeof palette.description === "string" ? palette.description : "",
    });
  }
  activePaletteOptions = normalized;
  return activePaletteOptions;
};

let activeFontOptions: readonly FontDef[] = FONT_OPTIONS;

export const getFontOptions = (): readonly FontDef[] => activeFontOptions;

export const setFontOptions = (
  options: readonly FontDef[],
): readonly FontDef[] => {
  if (options === FONT_OPTIONS) {
    activeFontOptions = FONT_OPTIONS;
    return activeFontOptions;
  }
  if (!Array.isArray(options)) {
    throw new Error("setFontOptions requires an array of font definitions");
  }
  const normalized: FontDef[] = [];
  for (const font of options) {
    if (
      !font ||
      typeof font.key !== "string" ||
      font.key.trim() === "" ||
      typeof font.name !== "string" ||
      font.name.trim() === ""
    ) {
      throw new Error(
        "setFontOptions entries require non-empty string key and name",
      );
    }
    if (font.family !== undefined && typeof font.family !== "string") {
      throw new Error("setFontOptions family must be a string");
    }
    if (font.mono !== undefined && typeof font.mono !== "string") {
      throw new Error("setFontOptions mono must be a string");
    }
    normalized.push({
      key: font.key,
      name: font.name,
      ...(font.family !== undefined ? { family: font.family } : {}),
      ...(font.mono !== undefined ? { mono: font.mono } : {}),
    });
  }
  activeFontOptions = normalized;
  return activeFontOptions;
};

export const getThemeDefaults = (): ThemeDefaults => ({ ...activeDefaults });

export const setThemeDefaults = (
  overrides: ThemeDefaultsInput,
): ThemeDefaults => {
  const resolvedMode = overrides.PRIMARY_MODE ?? overrides.primaryMode;
  const resolvedLight =
    overrides.PRIMARY_LIGHT ?? overrides.primaryLight ?? overrides.PRIMARY;
  const resolvedDark =
    overrides.PRIMARY_DARK ?? overrides.primaryDark ?? overrides.PRIMARY;

  activeDefaults = {
    PALETTE: overrides.PALETTE ?? activeDefaults.PALETTE,
    PRIMARY_MODE:
      resolvedMode && isPrimaryMode(resolvedMode)
        ? resolvedMode
        : activeDefaults.PRIMARY_MODE,
    PRIMARY_LIGHT: resolvedLight ?? activeDefaults.PRIMARY_LIGHT,
    PRIMARY_DARK: resolvedDark ?? activeDefaults.PRIMARY_DARK,
    NEUTRAL: overrides.NEUTRAL ?? activeDefaults.NEUTRAL,
    RADIUS: overrides.RADIUS ?? activeDefaults.RADIUS,
    FONT: overrides.FONT ?? activeDefaults.FONT,
    THEME: overrides.THEME ?? activeDefaults.THEME,
    MOTION: overrides.MOTION ?? activeDefaults.MOTION,
  };
  return { ...activeDefaults };
};

export const DEFAULT_STORAGE_PREFIX = "vanduo-";

const STORAGE_SUFFIXES = {
  PALETTE: "palette",
  PRIMARY: "primary-color",
  PRIMARY_EXPLICIT: "primary-explicit",
  PRIMARY_MODE: "primary-mode",
  PRIMARY_LIGHT: "primary-color-light",
  PRIMARY_DARK: "primary-color-dark",
  NEUTRAL: "neutral-color",
  RADIUS: "radius",
  FONT: "font-preference",
  THEME: "theme-preference",
} as const;

let storagePrefix = DEFAULT_STORAGE_PREFIX;
let themePersistence = true;

export const setThemePersistence = (enabled: boolean): void => {
  themePersistence = enabled;
};

export const getThemePersistence = (): boolean => themePersistence;

export const getStoragePrefix = (): string => storagePrefix;

export const setStoragePrefix = (prefix: string): string => {
  if (typeof prefix !== "string" || prefix.length === 0) {
    throw new Error(
      'setStoragePrefix requires a non-empty string (e.g. "app-name-")',
    );
  }
  storagePrefix = prefix;
  return storagePrefix;
};

const storageKeys = () => ({
  PALETTE: `${storagePrefix}${STORAGE_SUFFIXES.PALETTE}`,
  PRIMARY: `${storagePrefix}${STORAGE_SUFFIXES.PRIMARY}`,
  PRIMARY_EXPLICIT: `${storagePrefix}${STORAGE_SUFFIXES.PRIMARY_EXPLICIT}`,
  PRIMARY_MODE: `${storagePrefix}${STORAGE_SUFFIXES.PRIMARY_MODE}`,
  PRIMARY_LIGHT: `${storagePrefix}${STORAGE_SUFFIXES.PRIMARY_LIGHT}`,
  PRIMARY_DARK: `${storagePrefix}${STORAGE_SUFFIXES.PRIMARY_DARK}`,
  NEUTRAL: `${storagePrefix}${STORAGE_SUFFIXES.NEUTRAL}`,
  RADIUS: `${storagePrefix}${STORAGE_SUFFIXES.RADIUS}`,
  FONT: `${storagePrefix}${STORAGE_SUFFIXES.FONT}`,
  THEME: `${storagePrefix}${STORAGE_SUFFIXES.THEME}`,
});

const isPalette = (value: string): value is Palette =>
  value === activeDefaults.PALETTE ||
  activePaletteOptions.some((p) => p.key === value);

const PRIMARY_KEYS = PRIMARY_COLORS.map((c) => c.key);
const isPrimaryColor = (value: string): boolean =>
  (PRIMARY_KEYS as readonly string[]).includes(value);

const NEUTRAL_KEYS = NEUTRAL_COLORS.map((c) => c.key);
const isNeutralColor = (value: string): boolean =>
  (NEUTRAL_KEYS as readonly string[]).includes(value);

const isFontOption = (value: string): boolean =>
  value === "system" ||
  value === activeDefaults.FONT ||
  activeFontOptions.some((font) => font.key === value);

const applyFontPreference = (root: HTMLElement, font: string): void => {
  root.setAttribute("data-font", font);
  const match = activeFontOptions.find((fontOption) => fontOption.key === font);
  const family = match?.family?.trim();
  const mono = match?.mono?.trim();
  if (family) {
    root.style.setProperty("--vd-font-family-sans", family);
    root.style.setProperty("--vd-font-family-base", family);
  } else {
    root.style.removeProperty("--vd-font-family-sans");
    root.style.removeProperty("--vd-font-family-base");
  }
  if (mono) {
    root.style.setProperty("--vd-font-family-mono", mono);
  } else {
    root.style.removeProperty("--vd-font-family-mono");
  }
};

export interface ThemePreference {
  palette: Palette;
  theme: ThemeMode;
  primary: string;
  neutral: string;
  radius: RadiusOption;
  font: string;
}

const isClient = (): boolean => typeof window !== "undefined";

const prefersDark = (): boolean => {
  if (!isClient() || typeof window.matchMedia !== "function") return false;
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  return !!mq && mq.matches;
};

export const resolveEffectiveScheme = (theme: ThemeMode): "light" | "dark" => {
  if (theme === "system") {
    return prefersDark() ? "dark" : "light";
  }
  return theme;
};

/** Default primary depends on the effective light/dark scheme. */
export const defaultPrimary = (theme: ThemeMode): string =>
  resolveEffectiveScheme(theme) === "dark"
    ? activeDefaults.PRIMARY_DARK
    : activeDefaults.PRIMARY_LIGHT;

const read = (key: string, fallback: string): string => {
  if (!isClient()) return fallback;
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};

const readNullable = (key: string): string | null => {
  if (!isClient()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string): void => {
  if (!isClient()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage may be unavailable */
  }
};

export const defaultPreference = (): ThemePreference => ({
  palette: activeDefaults.PALETTE,
  theme: activeDefaults.THEME,
  primary: defaultPrimary(activeDefaults.THEME),
  neutral: activeDefaults.NEUTRAL,
  radius: activeDefaults.RADIUS,
  font: activeDefaults.FONT,
});

export const defaultPrimaryScope = (): PrimaryScopeState => ({
  mode: activeDefaults.PRIMARY_MODE,
  light: activeDefaults.PRIMARY_LIGHT,
  dark: activeDefaults.PRIMARY_DARK,
});

const loadPrimaryScopeFromStorage = (
  theme: ThemeMode,
  fallbackPrimary: string,
): PrimaryScopeState => {
  const keys = storageKeys();
  const rawMode = read(keys.PRIMARY_MODE, activeDefaults.PRIMARY_MODE);
  const mode: PrimaryColorMode = isPrimaryMode(rawMode)
    ? rawMode
    : activeDefaults.PRIMARY_MODE;
  const storedLight = readNullable(keys.PRIMARY_LIGHT);
  const storedDark = readNullable(keys.PRIMARY_DARK);

  if (mode === "split") {
    return {
      mode: "split",
      light:
        storedLight && isPrimaryColor(storedLight)
          ? storedLight
          : activeDefaults.PRIMARY_LIGHT,
      dark:
        storedDark && isPrimaryColor(storedDark)
          ? storedDark
          : activeDefaults.PRIMARY_DARK,
    };
  }

  const explicit = read(keys.PRIMARY_EXPLICIT, "false") === "true";
  const resolved = isPrimaryColor(fallbackPrimary)
    ? fallbackPrimary
    : defaultPrimary(theme);
  return {
    mode: "unified",
    light: explicit ? resolved : activeDefaults.PRIMARY_LIGHT,
    dark: explicit ? resolved : activeDefaults.PRIMARY_DARK,
  };
};

export const loadPreference = (): ThemePreference => {
  const keys = storageKeys();
  const rawTheme = read(keys.THEME, activeDefaults.THEME) as ThemeMode;
  const theme = THEME_MODES.includes(rawTheme)
    ? rawTheme
    : activeDefaults.THEME;
  const radius = read(keys.RADIUS, activeDefaults.RADIUS) as RadiusOption;
  const palette = read(keys.PALETTE, activeDefaults.PALETTE);
  const rawPrimary = read(keys.PRIMARY, defaultPrimary(theme));
  const neutral = read(keys.NEUTRAL, activeDefaults.NEUTRAL);
  const font = read(keys.FONT, activeDefaults.FONT);
  const explicit = read(keys.PRIMARY_EXPLICIT, "false") === "true";
  primaryExplicitlySet = explicit;

  const scope = loadPrimaryScopeFromStorage(theme, rawPrimary);
  let primary = isPrimaryColor(rawPrimary) ? rawPrimary : defaultPrimary(theme);
  if (scope.mode === "split") {
    primary =
      resolveEffectiveScheme(theme) === "dark" ? scope.dark : scope.light;
  }

  return {
    palette: isPalette(palette) ? palette : activeDefaults.PALETTE,
    theme,
    primary,
    neutral: isNeutralColor(neutral) ? neutral : activeDefaults.NEUTRAL,
    radius: RADIUS_OPTIONS.includes(radius) ? radius : activeDefaults.RADIUS,
    font: isFontOption(font) ? font : activeDefaults.FONT,
  };
};

const isDefaultPrimary = (primary: string): boolean =>
  primary === activeDefaults.PRIMARY_LIGHT ||
  primary === activeDefaults.PRIMARY_DARK;

let primaryExplicitlySet = false;

export interface ApplyPreferenceOptions {
  /** Skip the automatic default-primary swap (used by setPrimary / split mode). */
  skipPrimaryAutoSwap?: boolean;
}

export const applyPreference = (
  prefs: ThemePreference,
  options?: ApplyPreferenceOptions,
): void => {
  if (!isClient()) return;
  const root = document.documentElement;

  if (
    !options?.skipPrimaryAutoSwap &&
    !primaryExplicitlySet &&
    isDefaultPrimary(prefs.primary)
  ) {
    prefs.primary = defaultPrimary(prefs.theme);
  }

  root.setAttribute("data-palette", prefs.palette);
  root.setAttribute("data-primary", prefs.primary);
  root.setAttribute("data-neutral", prefs.neutral);
  root.setAttribute("data-radius", prefs.radius);
  root.style.setProperty("--vd-radius-scale", prefs.radius);
  applyFontPreference(root, prefs.font);

  if (prefs.theme === "system") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", prefs.theme);
  }
};

export const persistPreference = (prefs: ThemePreference): void => {
  const keys = storageKeys();
  write(keys.PALETTE, prefs.palette);
  write(keys.THEME, prefs.theme);
  write(keys.PRIMARY, prefs.primary);
  write(keys.PRIMARY_EXPLICIT, primaryExplicitlySet ? "true" : "false");
  write(keys.NEUTRAL, prefs.neutral);
  write(keys.RADIUS, prefs.radius);
  write(keys.FONT, prefs.font);
};

const persistPrimaryScope = (scope: PrimaryScopeState): void => {
  const keys = storageKeys();
  write(keys.PRIMARY_MODE, scope.mode);
  write(keys.PRIMARY_LIGHT, scope.light);
  write(keys.PRIMARY_DARK, scope.dark);
};

export { isDefaultPrimary };

let themeState: ThemePreference | null = null;
let primaryScopeState: PrimaryScopeState | null = null;

const ensureThemeState = (): {
  state: ThemePreference;
  scope: PrimaryScopeState;
} => {
  if (!themeState || !primaryScopeState) {
    const loaded =
      isClient() && themePersistence ? loadPreference() : defaultPreference();
    const initialScope =
      isClient() && themePersistence
        ? loadPrimaryScopeFromStorage(loaded.theme, loaded.primary)
        : defaultPrimaryScope();
    themeState = reactive<ThemePreference>(loaded);
    primaryScopeState = reactive<PrimaryScopeState>(initialScope);
    if (isClient()) {
      applyPreference(themeState, {
        skipPrimaryAutoSwap:
          primaryExplicitlySet || primaryScopeState.mode === "split",
      });
    }
  }
  return { state: themeState, scope: primaryScopeState };
};

const commitThemeState = (): void => {
  const { state, scope } = ensureThemeState();
  applyPreference(state, {
    skipPrimaryAutoSwap: primaryExplicitlySet || scope.mode === "split",
  });
  if (themePersistence) {
    persistPreference(state);
    persistPrimaryScope(scope);
  }
};

let consumerCount = 0;
let mediaQuery: MediaQueryList | null = null;

const onSchemeChange = (): void => {
  if (themeState && themeState.theme === "system") {
    if (primaryScopeState?.mode === "split") {
      const scheme = resolveEffectiveScheme("system");
      themeState.primary =
        scheme === "dark" ? primaryScopeState.dark : primaryScopeState.light;
      applyPreference(themeState, { skipPrimaryAutoSwap: true });
      return;
    }
    if (!primaryExplicitlySet && isDefaultPrimary(themeState.primary)) {
      applyPreference(themeState);
    } else {
      applyPreference(themeState, { skipPrimaryAutoSwap: true });
    }
  }
};

const attachSchemeListener = (): void => {
  consumerCount += 1;
  if (
    consumerCount === 1 &&
    isClient() &&
    typeof window.matchMedia === "function"
  ) {
    mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQuery.addEventListener("change", onSchemeChange);
  }
};

const detachSchemeListener = (): void => {
  consumerCount = Math.max(0, consumerCount - 1);
  if (consumerCount === 0 && mediaQuery) {
    mediaQuery.removeEventListener("change", onSchemeChange);
    mediaQuery = null;
  }
};

export interface ThemePreferenceApi {
  /** The shared reactive preference (six fields). Read in templates/computeds. */
  state: ThemePreference;
  /** Reactive Unified vs Split primary color state (`mode`, `light`, `dark`). */
  primaryScope: PrimaryScopeState;
  setTheme: (theme: ThemeMode) => void;
  setPalette: (palette: Palette) => void;
  setPrimary: (primary: string) => void;
  setPrimaryMode: (mode: PrimaryColorMode) => void;
  setSchemePrimaries: (pair: { light?: string; dark?: string }) => void;
  setNeutral: (neutral: string) => void;
  setRadius: (radius: RadiusOption) => void;
  setFont: (font: string) => void;
  /** Restore every field to `defaultPreference()` and apply the persistence policy. */
  reset: () => void;
}

export const useThemePreference = (): ThemePreferenceApi => {
  const { state, scope } = ensureThemeState();

  if (isClient() && themePersistence) {
    const loaded = loadPreference();
    const loadedScope = loadPrimaryScopeFromStorage(
      loaded.theme,
      loaded.primary,
    );
    Object.assign(state, loaded);
    Object.assign(scope, loadedScope);
    applyPreference(state, {
      skipPrimaryAutoSwap: primaryExplicitlySet || scope.mode === "split",
    });
  }

  if (getCurrentInstance()) {
    onMounted(attachSchemeListener);
    onBeforeUnmount(detachSchemeListener);
  }

  const setField = <K extends keyof ThemePreference>(
    key: K,
    value: ThemePreference[K],
  ): void => {
    state[key] = value;
    commitThemeState();
  };

  return {
    state,
    primaryScope: scope,
    setTheme: (theme) => {
      if (scope.mode === "split") {
        const nextScheme = resolveEffectiveScheme(theme);
        state.primary = nextScheme === "dark" ? scope.dark : scope.light;
        state.theme = theme;
        commitThemeState();
        return;
      }
      const outgoingDefault = defaultPrimary(state.theme);
      if (!primaryExplicitlySet && state.primary === outgoingDefault) {
        state.primary = defaultPrimary(theme);
      }
      state.theme = theme;
      commitThemeState();
    },
    setPalette: (palette) => setField("palette", palette),
    setPrimary: (primary) => {
      if (scope.mode === "split") {
        const currentScheme = resolveEffectiveScheme(state.theme);
        if (currentScheme === "dark") {
          scope.dark = primary;
        } else {
          scope.light = primary;
        }
        primaryExplicitlySet = true;
        state.primary = primary;
        commitThemeState();
        return;
      }
      primaryExplicitlySet = primary !== defaultPrimary(state.theme);
      scope.light = primaryExplicitlySet
        ? primary
        : activeDefaults.PRIMARY_LIGHT;
      scope.dark = primaryExplicitlySet ? primary : activeDefaults.PRIMARY_DARK;
      state.primary = primary;
      commitThemeState();
    },
    setPrimaryMode: (mode) => {
      if (mode !== "unified" && mode !== "split") return;
      if (mode === "unified") {
        scope.mode = "unified";
        scope.light = state.primary;
        scope.dark = state.primary;
        primaryExplicitlySet = true;
        commitThemeState();
        return;
      }
      // Switching unified -> split: keep current hue on active scheme, and ensure
      // the opposite scheme starts from its stored/default accent if identical.
      const currentScheme = resolveEffectiveScheme(state.theme);
      if (currentScheme === "dark") {
        scope.dark = state.primary;
        if (!isPrimaryColor(scope.light) || !primaryExplicitlySet) {
          scope.light = activeDefaults.PRIMARY_LIGHT;
        }
      } else {
        scope.light = state.primary;
        if (!isPrimaryColor(scope.dark) || !primaryExplicitlySet) {
          scope.dark = activeDefaults.PRIMARY_DARK;
        }
      }
      scope.mode = "split";
      state.primary = currentScheme === "dark" ? scope.dark : scope.light;
      commitThemeState();
    },
    setSchemePrimaries: (pair) => {
      if (pair.light && isPrimaryColor(pair.light)) {
        scope.light = pair.light;
      }
      if (pair.dark && isPrimaryColor(pair.dark)) {
        scope.dark = pair.dark;
      }
      if (scope.mode === "split") {
        const scheme = resolveEffectiveScheme(state.theme);
        state.primary = scheme === "dark" ? scope.dark : scope.light;
      }
      commitThemeState();
    },
    setNeutral: (neutral) => setField("neutral", neutral),
    setRadius: (radius) => setField("radius", radius),
    setFont: (font) => setField("font", font),
    reset: () => {
      primaryExplicitlySet = false;
      Object.assign(scope, defaultPrimaryScope());
      const next = defaultPreference();
      if (scope.mode === "split") {
        next.primary =
          resolveEffectiveScheme(next.theme) === "dark"
            ? scope.dark
            : scope.light;
      }
      Object.assign(state, next);
      commitThemeState();
    },
  };
};
