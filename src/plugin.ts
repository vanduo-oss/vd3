import type { App, Plugin } from "vue";
import {
  getThemePersistence,
  setFontOptions,
  setStoragePrefix,
  setThemeDefaults,
  setThemePersistence,
  type FontDef,
  type ThemeDefaultsInput,
} from "./composables/useTheme";
import {
  hasStoredMotion,
  initMotion,
  setMotion,
  type MotionMode,
} from "./composables/useMotion";

export interface VanduoVueOptions {
  /**
   * Initial motion mode (default "auto" = follow OS). Stored user choice
   * wins unless themePersistence=false.
   */
  motion?: MotionMode;
  /**
   * Site-specific theme default overrides, shallow-merged over the generic
   * generated baseline (e.g. `{ PRIMARY_DARK: "blue" }`). Applied
   * synchronously on install, before the theme model first reads defaults.
   */
  themeDefaults?: ThemeDefaultsInput;
  /**
   * Fonts the theme layer and customizer offer. Replaces the generated
   * catalog. Each entry needs `key` and `name`; optional `family` / `mono`
   * are CSS stacks written inline. Omit them to keep `[data-font]` rules.
   * Pass `FONT_OPTIONS` to restore the built-in list. Set this before the
   * theme model first reads storage.
   */
  fontOptions?: readonly FontDef[];
  /**
   * localStorage key prefix for theme preferences (default `"vanduo-"`).
   * Applied synchronously on install, before the theme model first reads
   * storage. Example: `"ts-school-"` → `ts-school-theme-preference`, etc.
   */
  storagePrefix?: string;
  /** Automatic singleton storage reads/writes (default true). Set false when
   * the app owns saved preferences and controls are temporary previews.
   * Explicit loadPreference/persistPreference helpers remain available.
   */
  themePersistence?: boolean;
}

/**
 * Vue plugin: `app.use(VanduoVue, options?)`. Configures `storagePrefix`,
 * `themeDefaults`, `fontOptions`, and automatic theme persistence. vd3 is fully
 * standalone: there is no framework IIFE runtime to load (the old
 * `loadVanduoRuntime` export is gone).
 */
export const VanduoVue: Plugin<VanduoVueOptions> = {
  install(_app: App, options: VanduoVueOptions = {}) {
    if (options.themePersistence !== undefined) {
      setThemePersistence(options.themePersistence);
    }
    if (options.storagePrefix !== undefined) {
      setStoragePrefix(options.storagePrefix);
    }
    if (options.fontOptions) {
      setFontOptions(options.fontOptions);
    }
    if (options.themeDefaults) {
      setThemeDefaults(options.themeDefaults);
    }
    initMotion();
    if (
      options.motion !== undefined &&
      (!getThemePersistence() || !hasStoredMotion())
    ) {
      setMotion(options.motion, { persist: false });
    }
  },
};

export default VanduoVue;
