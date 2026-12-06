<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import VdColorRosette from "./VdColorRosette.vue";
import VdIcon from "./VdIcon.vue";
import { useClickOutside } from "../composables/useClickOutside";
import {
  getIconPackOptions,
  useIconPack,
  type IconPackDef,
} from "../composables/useIconPack";
import {
  motionMode,
  setMotion,
  useReducedMotion,
  type MotionMode,
} from "../composables/useMotion";
import {
  useThemePreference,
  getFontOptions,
  getPaletteOptions,
  getStoragePrefix,
  getThemeDefaults,
  setFontOptions,
  NEUTRAL_COLORS,
  PRIMARY_COLORS,
  PRIMARY_COLOR_MODES,
  RADIUS_OPTIONS,
  type FontDef,
  type Palette,
  type PaletteDef,
  type PrimaryColorMode,
  type RadiusOption,
  type ThemeMode,
} from "../composables/useTheme";
import {
  installThemeFavicon,
  type ThemeFaviconOptions,
} from "../composables/useThemeFavicon";
import type {
  StudioAlign,
  StudioCustomizerSize,
  StudioGlass,
  StudioMotion,
  StudioMotionSpeed,
  SwatchFanDirection,
  SwatchFanDirectionOption,
  ThemeCustomizerVariant,
} from "../types";

/**
 * VdThemeCustomizer — theme control surface for Vanduo Vue 3.
 *
 * Presentations (`variant`):
 * - `panel`: classic 320px slide-in/dropdown editor.
 * - `swatches`: hinged primary-only radial fan for compact chrome.
 * - `studio`: frosted glass Theme Customizer modal (`full` XL layout
 *   with twin 360-degree swatch-blade rosettes + visual mini-demos, or
 *   `compact` twin-ring card).
 */
interface Props {
  /** Header title and accessible dialog label in `variant="studio"` (default `"Theme Customizer"`). */
  title?: string;
  /** Render the palette-selection switch when multiple palettes are available. */
  showPalette?: boolean;
  /** Render the font-family selector. */
  showFont?: boolean;
  /** Render the icon-pack selector when multiple icon packs are available. */
  showIconPack?: boolean;
  /** Render the motion mode control (auto/full/reduce/off). */
  showMotion?: boolean;
  /** Render the Unified | Split primary color scope toggle (`panel` & `studio`). */
  showPrimaryMode?: boolean;
  /** Custom palette catalog. */
  palettes?: readonly PaletteDef[];
  /** Custom font catalog. */
  fonts?: readonly FontDef[];
  /** Custom icon-pack catalog. */
  iconPacks?: readonly IconPackDef[];
  /** Presentation mode: `panel` (default), `swatches`, or `studio`. */
  variant?: ThemeCustomizerVariant;
  /** Initial / controlled size mode for `variant="studio"` (`full` default, or `compact`). */
  studioSize?: StudioCustomizerSize;
  /** Persist `Full` / `Compact` `studioSize` selection in `localStorage` (`false` default). */
  persistStudioSize?: boolean;
  /** Optional custom `localStorage` key for `persistStudioSize` (defaults to `${getStoragePrefix()}studio-size`). */
  studioSizeStorageKey?: string;
  /** Alignment of `variant="studio"` along the host dock/navbar axis (`dock-end` default, `center`, or `trigger`). */
  studioAlign?: StudioAlign;
  /** Open/close motion sequence for `variant="studio"` (`spring` default). */
  studioMotion?: StudioMotion;
  /** Fibonacci duration multiplier for `variant="studio"` open/close motion (`1` default; `1 | 2 | 3 | 5`). */
  studioMotionSpeed?: StudioMotionSpeed;
  /** Surface glass preset for `variant="studio"` (`oola-frost` default). */
  studioGlass?: StudioGlass;
  /** Render the `Light | Dark | System` color scheme switcher in `variant="studio"`. */
  showScheme?: boolean;
  /** Optional controlled color scheme (`light` | `dark` | `system`). */
  theme?: ThemeMode;
  /** Render the `"Copy"` `setThemeDefaults(...)` snippet button in `variant="studio"`. */
  copyable?: boolean;
  /** Restrict primary swatches (`swatches` fan and `studio` primary dial) to these keys. */
  swatches?: readonly string[];
  /** Unfold axis (`swatches` and `studio`). `auto` points away from nearest viewport edge. */
  direction?: SwatchFanDirectionOption;
  /** Apply a primary hue, and a studio neutral, on hover and restore it if uncommitted (`swatches` and `studio`). */
  preview?: boolean;
  /** Optional controlled primary hue. */
  primary?: string;
  /** Optional controlled neutral scale. */
  neutral?: string;
  /** Optional controlled primary scope (`unified` | `split`). */
  primaryMode?: PrimaryColorMode;
  /** Optional controlled light-scheme primary readout for `split` mode. */
  primaryLight?: string;
  /** Optional controlled dark-scheme primary readout for `split` mode. */
  primaryDark?: string;
  /** Synchronize `<link rel="icon">` dynamically with the active primary color. */
  favicon?: boolean | ThemeFaviconOptions;
}

const props = withDefaults(defineProps<Props>(), {
  title: "Theme Customizer",
  showPalette: true,
  showFont: true,
  showIconPack: true,
  showMotion: true,
  showPrimaryMode: true,
  variant: "panel",
  studioSize: "full",
  persistStudioSize: false,
  studioSizeStorageKey: "",
  studioAlign: "dock-end",
  studioMotion: "spring",
  studioMotionSpeed: 1,
  studioGlass: "oola-frost",
  showScheme: true,
  theme: undefined,
  copyable: true,
  swatches: undefined,
  direction: "auto",
  preview: true,
  primary: undefined,
  neutral: undefined,
  primaryMode: undefined,
  primaryLight: undefined,
  primaryDark: undefined,
  palettes: undefined,
  fonts: undefined,
  iconPacks: undefined,
  favicon: false,
});

const emit = defineEmits<{
  "update:primary": [value: string];
  "update:neutral": [value: string];
  "update:primaryMode": [value: PrimaryColorMode];
  "update:studioSize": [value: StudioCustomizerSize];
  "update:theme": [value: ThemeMode];
  /** Explicit user selection events (distinct from hover/cancel previews). */
  "select:primary": [value: string];
  "select:primaryMode": [value: PrimaryColorMode];
  "select:neutral": [value: string];
  "select:font": [value: string];
  "select:iconPack": [value: string];
  "select:radius": [value: RadiusOption];
  "select:motion": [value: MotionMode];
  "select:palette": [value: Palette];
  "select:theme": [value: ThemeMode];
  copy: [snippet: string];
  reset: [];
}>();

const themeEngine = useThemePreference();
const prefs = themeEngine.state;
const scopeState = themeEngine.primaryScope;
const { reduced: reducedMotion, off: motionOff } = useReducedMotion();
const fontList = computed(() => props.fonts ?? getFontOptions());
const paletteList = computed(() => props.palettes ?? getPaletteOptions());
const iconPackEngine = useIconPack();
const iconPackList = computed(() => props.iconPacks ?? getIconPackOptions());
const activeIconPackKey = computed(() => iconPackEngine.activePackKey.value);

const resolvedStudioSizeKey = computed(
  () => props.studioSizeStorageKey || `${getStoragePrefix()}studio-size`,
);

const readStoredStudioSize = (): StudioCustomizerSize | null => {
  if (!props.persistStudioSize || typeof localStorage === "undefined") {
    return null;
  }
  try {
    const raw = localStorage.getItem(resolvedStudioSizeKey.value);
    return raw === "full" || raw === "compact" ? raw : null;
  } catch {
    return null;
  }
};

const writeStoredStudioSize = (size: StudioCustomizerSize): void => {
  if (!props.persistStudioSize || typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(resolvedStudioSizeKey.value, size);
  } catch {
    /* ignore quota / private mode */
  }
};

const initialStoredSize = readStoredStudioSize();
const localStudioSize = ref<StudioCustomizerSize>(
  initialStoredSize ?? props.studioSize,
);
const isFullStudio = computed(() => localStudioSize.value === "full");

const applyStudioSize = (
  size: StudioCustomizerSize,
  userInitiated: boolean,
): void => {
  if (localStudioSize.value === size) return;
  const wasFull = localStudioSize.value === "full";
  const canAnimateResize =
    isOpen.value &&
    !reducedMotion.value &&
    !motionOff.value &&
    typeof studioSurfaceRef.value?.animate === "function";

  if (
    (studioAnims.length > 0 || studioResizeAnims.length > 0) &&
    isOpen.value
  ) {
    cancelStudioAnimations();
    studioPhase.value = "morphed";
  }

  const fromRect = canAnimateResize
    ? (studioSurfaceRef.value?.getBoundingClientRect() ?? null)
    : null;

  localStudioSize.value = size;
  if (userInitiated) {
    writeStoredStudioSize(size);
    emit("update:studioSize", size);
  }
  positionStudio();
  void nextTick(() => {
    positionStudio();
    if (fromRect && isOpen.value) {
      playStudioSizeMorph(fromRect, wasFull, size === "full");
    }
  });
};

watch(
  () => props.studioSize,
  (next) => {
    applyStudioSize(next, false);
  },
);

const setStudioSize = (size: StudioCustomizerSize): void => {
  applyStudioSize(size, true);
};

const sameFontCatalog = (fonts: readonly FontDef[]): boolean => {
  const current = getFontOptions();
  return (
    current.length === fonts.length &&
    fonts.every((font, index) => {
      const existing = current[index];
      return (
        existing?.key === font.key &&
        existing.name === font.name &&
        existing.family === font.family &&
        existing.mono === font.mono
      );
    })
  );
};

watch(
  () => props.fonts,
  (fonts) => {
    if (!fonts || sameFontCatalog(fonts)) return;
    setFontOptions(fonts);
    const defaultFont = getThemeDefaults().FONT;
    const isValid =
      prefs.font === "system" ||
      prefs.font === defaultFont ||
      fonts.some((font) => font.key === prefs.font);
    themeEngine.setFont(isValid ? prefs.font : (fonts[0]?.key ?? defaultFont));
  },
  { immediate: true },
);

// ── Optional Favicon Sync ────────────────────────────────────
let stopFavicon: (() => void) | null = null;

const syncFaviconInstaller = (): void => {
  stopFavicon?.();
  stopFavicon = null;
  if (!props.favicon || typeof document === "undefined") return;
  const opts: ThemeFaviconOptions =
    typeof props.favicon === "object" ? props.favicon : {};
  stopFavicon = installThemeFavicon(opts);
};

const isOpen = ref(false);
const panelRef = ref<HTMLElement | null>(null);
const fanRef = ref<HTMLElement | null>(null);
const studioRef = ref<HTMLElement | null>(null);
const studioSurfaceRef = ref<HTMLElement | null>(null);
const sliderTrackRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);

const PANEL_WIDTH = 320;
const STUDIO_COMPACT_WIDTH_REM = 28;
const STUDIO_FULL_WIDTH_REM = 74;
const STUDIO_FALLBACK_HEIGHT = 560;
const MOBILE_BREAKPOINT = 768;

const isSwatches = computed(() => props.variant === "swatches");
const isStudio = computed(() => props.variant === "studio");
const usesHingedChrome = computed(() => isSwatches.value || isStudio.value);

const isControlled = computed(() => props.primary !== undefined);
const activePrimary = computed(() =>
  isControlled.value ? (props.primary as string) : prefs.primary,
);

const isNeutralControlled = computed(() => props.neutral !== undefined);
const activeNeutral = computed(() =>
  isNeutralControlled.value ? (props.neutral as string) : prefs.neutral,
);
const snapshotNeutral = ref("");
const hoverNeutralKey = ref<string | null>(null);

const isPrimaryModeControlled = computed(() => props.primaryMode !== undefined);
const activePrimaryMode = computed<PrimaryColorMode>(() =>
  isPrimaryModeControlled.value
    ? (props.primaryMode as PrimaryColorMode)
    : scopeState.mode,
);

const splitLightKey = computed(() => props.primaryLight ?? scopeState.light);
const splitDarkKey = computed(() => props.primaryDark ?? scopeState.dark);

const findColorDef = (key: string) =>
  PRIMARY_COLORS.find((c) => c.key === key) ?? PRIMARY_COLORS[0];

const splitLightDef = computed(() => findColorDef(splitLightKey.value));
const splitDarkDef = computed(() => findColorDef(splitDarkKey.value));

const applyPrimary = (primary: string): void => {
  if (isControlled.value) {
    emit("update:primary", primary);
    return;
  }
  themeEngine.setPrimary(primary);
};

const applyNeutral = (neutral: string): void => {
  if (isNeutralControlled.value) {
    emit("update:neutral", neutral);
    return;
  }
  themeEngine.setNeutral(neutral);
};

const setPrimaryModeChoice = (mode: PrimaryColorMode): void => {
  if (!PRIMARY_COLOR_MODES.includes(mode)) return;
  if (isPrimaryModeControlled.value) {
    emit("update:primaryMode", mode);
  } else {
    themeEngine.setPrimaryMode(mode);
  }
  emit("select:primaryMode", mode);
};

const STUDIO_SCHEME_OPTIONS: readonly {
  key: ThemeMode;
  label: string;
  ariaLabel: string;
  icon: string;
}[] = [
  { key: "light", label: "Light", ariaLabel: "Light theme", icon: "sun" },
  { key: "dark", label: "Dark", ariaLabel: "Dark theme", icon: "moon" },
  {
    key: "system",
    label: "System",
    ariaLabel: "System theme",
    icon: "monitor",
  },
];

const isThemeControlled = computed(() => props.theme !== undefined);
const activeThemeMode = computed<ThemeMode>(() =>
  isThemeControlled.value ? (props.theme as ThemeMode) : prefs.theme,
);

const setSchemeChoice = (mode: ThemeMode): void => {
  if (isThemeControlled.value) {
    emit("update:theme", mode);
  } else {
    themeEngine.setTheme(mode);
    emit("update:theme", mode);
  }
  emit("select:theme", mode);
};

const isCopied = ref(false);
let copyTimer: ReturnType<typeof setTimeout> | null = null;

const buildThemeDefaultsSnippet = (): string => {
  const lines = [
    "setThemeDefaults({",
    `  PALETTE: ${JSON.stringify(prefs.palette)},`,
  ];
  if (activePrimaryMode.value === "split") {
    lines.push('  PRIMARY_MODE: "split",');
    lines.push(`  PRIMARY_LIGHT: ${JSON.stringify(splitLightKey.value)},`);
    lines.push(`  PRIMARY_DARK: ${JSON.stringify(splitDarkKey.value)},`);
  } else {
    lines.push(`  PRIMARY: ${JSON.stringify(activePrimary.value)},`);
  }
  lines.push(
    `  NEUTRAL: ${JSON.stringify(prefs.neutral)},`,
    `  RADIUS: ${JSON.stringify(prefs.radius)},`,
    `  FONT: ${JSON.stringify(prefs.font)},`,
    `  THEME: ${JSON.stringify(activeThemeMode.value)},`,
    `  MOTION: ${JSON.stringify(motionMode.value)},`,
    "});",
  );
  return lines.join("\n");
};

const copyThemeConfig = async (): Promise<void> => {
  const snippet = buildThemeDefaultsSnippet();
  try {
    await navigator?.clipboard?.writeText?.(snippet);
  } catch {
    /* clipboard permission unavailable */
  }
  isCopied.value = true;
  if (copyTimer !== null) clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    isCopied.value = false;
    copyTimer = null;
  }, 1500);
  emit("copy", snippet);
};

const setPalette = (palette: Palette): void => {
  themeEngine.setPalette(palette);
  emit("select:palette", palette);
};
const setPrimary = (primary: string): void => {
  applyPrimary(primary);
  emit("select:primary", primary);
};
const setNeutral = (neutral: string): void => {
  applyNeutral(neutral);
  emit("select:neutral", neutral);
  if (isStudio.value) {
    snapshotNeutral.value = neutral;
    hoverNeutralKey.value = null;
  }
};
const setRadius = (radius: RadiusOption): void => {
  themeEngine.setRadius(radius);
  emit("select:radius", radius);
};
const setFont = (font: string): void => {
  themeEngine.setFont(font);
  emit("select:font", font);
};
const setIconPackChoice = (packKey: string): void => {
  iconPackEngine.setIconPack(packKey);
  emit("select:iconPack", packKey);
};
const setMotionMode = (mode: MotionMode): void => {
  setMotion(mode);
  emit("select:motion", mode);
};
const reset = (): void => {
  themeEngine.reset();
  iconPackEngine.resetIconPack();
  setMotion("auto");
  if (isStudio.value) {
    snapshotPrimary.value = activePrimary.value;
    hoverKey.value = null;
    hoverNeutralKey.value = null;
    snapshotNeutral.value = activeNeutral.value;
  }
  emit("reset");
  if (isStudio.value) {
    void nextTick(() => {
      if (hoverNeutralKey.value !== null) return;
      snapshotNeutral.value = activeNeutral.value;
    });
  }
};

const MOTION_MODES: readonly { key: MotionMode; name: string }[] = [
  { key: "auto", name: "Auto" },
  { key: "full", name: "Full" },
  { key: "reduce", name: "Reduce" },
  { key: "off", name: "Off" },
];

const STUDIO_MOTION_STOPS: readonly {
  key: MotionMode;
  name: string;
  hint: string;
  timing: string;
}[] = [
  { key: "off", name: "Off", hint: "Instant", timing: "0ms · Still" },
  {
    key: "reduce",
    name: "Reduce",
    hint: "Crossfade",
    timing: "89ms · Gentle fade",
  },
  {
    key: "auto",
    name: "Auto",
    hint: "System",
    timing: "OS · Adaptive",
  },
  {
    key: "full",
    name: "Full",
    hint: "Fibonacci",
    timing: "233–610ms · Golden spring",
  },
];

const BUILTIN_FONT_STACKS: Readonly<Record<string, string>> = {
  system:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  "jetbrains-mono":
    '"JetBrains Mono", "SF Mono", Monaco, "Cascadia Code", Consolas, monospace',
  nunito: '"Nunito", -apple-system, BlinkMacSystemFont, sans-serif',
  ubuntu: '"Ubuntu", -apple-system, BlinkMacSystemFont, sans-serif',
  lato: '"Lato", -apple-system, BlinkMacSystemFont, sans-serif',
  "open-sans": '"Open Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  inter: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
  "source-sans":
    '"Source Sans 3", -apple-system, BlinkMacSystemFont, sans-serif',
  "fira-sans": '"Fira Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  "ibm-plex": '"IBM Plex Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  "zen-dots": '"Zen Dots", -apple-system, BlinkMacSystemFont, sans-serif',
  rubik: '"Rubik", -apple-system, BlinkMacSystemFont, sans-serif',
  "titillium-web":
    '"Titillium Web", -apple-system, BlinkMacSystemFont, sans-serif',
};

const fontPreviewStack = (font: FontDef): string =>
  font.family?.trim() || BUILTIN_FONT_STACKS[font.key] || "inherit";

const RADIUS_LABELS: Readonly<Record<RadiusOption, string>> = {
  "0": "0 · Sharp",
  "0.125": "0.125",
  "0.25": "0.25",
  "0.375": "0.375",
  "0.5": "0.5 · Soft",
};

const RADIUS_COMPACT_LABELS: Readonly<Record<RadiusOption, string>> = {
  "0": "0 · Sharp",
  "0.125": "0.125",
  "0.25": "0.25",
  "0.375": "0.375",
  "0.5": "0.5 · Pill",
};

const resetPanelPosition = (): void => {
  const panel = panelRef.value;
  if (!panel) return;
  panel.style.top = "";
  panel.style.right = "";
  panel.style.left = "";
  panel.style.height = "";
  panel.style.maxHeight = "";
};

const positionPanel = (): void => {
  const panel = panelRef.value;
  const trigger = triggerRef.value;
  if (!panel || !trigger) return;

  if (window.innerWidth < MOBILE_BREAKPOINT) {
    resetPanelPosition();
    return;
  }

  const triggerRect = trigger.getBoundingClientRect();
  const panelTop = triggerRect.bottom + 8;
  const viewportWidth = window.innerWidth;
  let panelRight = viewportWidth - triggerRect.right;

  const panelLeft = viewportWidth - panelRight - PANEL_WIDTH;
  if (panelLeft < 8) {
    panelRight = viewportWidth - PANEL_WIDTH - 8;
  }

  panel.style.top = `${panelTop}px`;
  panel.style.right = `${panelRight}px`;
  panel.style.left = "";
  panel.style.height = "auto";
  panel.style.maxHeight = `calc(100vh - ${panelTop}px)`;
};

// ── Shared Hinged Direction & Swatches ───────────────────────

const FAN_SPREAD = 120;
const FAN_SPREAD_MIN = 30;
const HINGE_GAP = 26;
const VIEWPORT_GAP = 14;
const FAN_BLADE_FALLBACK = 96;

const FAN_BASE_ANGLES: Record<SwatchFanDirection, number> = {
  up: -90,
  down: 90,
  left: 180,
  right: 0,
};

const autoDir = ref<SwatchFanDirection>("up");
const fanSpread = ref(FAN_SPREAD);
const fanBaseOffset = ref(0);
const snapshotPrimary = ref("");
const finalized = ref(false);
const hoverKey = ref<string | null>(null);

const fanDir = computed<SwatchFanDirection>(() =>
  props.direction === "auto" ? autoDir.value : props.direction,
);

const fanSwatches = computed(() => {
  const allow = props.swatches;
  if (!allow || allow.length === 0) return PRIMARY_COLORS;
  const allowed = new Set(allow);
  return PRIMARY_COLORS.filter((c) => allowed.has(c.key));
});

const toDeg = (rad: number): number => (rad * 180) / Math.PI;
const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

const resolveAutoDirection = (rect: DOMRect): SwatchFanDirection => {
  const toTop = rect.top;
  const toBottom = window.innerHeight - rect.bottom;
  const toLeft = rect.left;
  const toRight = window.innerWidth - rect.right;
  const nearest = Math.min(toTop, toBottom, toLeft, toRight);
  if (nearest === toBottom) return "up";
  if (nearest === toTop) return "down";
  if (nearest === toLeft) return "right";
  return "left";
};

const fitFanToViewport = (
  cx: number,
  cy: number,
  dir: SwatchFanDirection,
): void => {
  const blade = fanRef.value?.querySelector<HTMLElement>(".tc-fan-item");
  const bladeLength =
    HINGE_GAP + (blade?.offsetWidth ?? FAN_BLADE_FALLBACK) + 10;

  const horizontal = dir === "up" || dir === "down";
  const sign = dir === "up" || dir === "right" ? 1 : -1;
  const c = horizontal ? cx : cy;
  const minC = VIEWPORT_GAP;
  const maxC =
    (horizontal ? window.innerWidth : window.innerHeight) - VIEWPORT_GAP;

  let lo = toDeg(Math.asin(clamp(((minC - c) * sign) / bladeLength, -1, 1)));
  let hi = toDeg(Math.asin(clamp(((maxC - c) * sign) / bladeLength, -1, 1)));
  if (lo > hi) [lo, hi] = [hi, lo];

  fanSpread.value = clamp(
    Math.min(FAN_SPREAD, hi - lo),
    FAN_SPREAD_MIN,
    FAN_SPREAD,
  );
  fanBaseOffset.value = (lo + hi) / 2;
};

const positionFan = (): void => {
  const fan = fanRef.value;
  const trigger = triggerRef.value;
  if (!fan || !trigger) return;

  const rect = trigger.getBoundingClientRect();
  if (props.direction === "auto") {
    autoDir.value = resolveAutoDirection(rect);
  }

  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  fan.style.left = `${cx}px`;
  fan.style.top = `${cy}px`;
  fitFanToViewport(cx, cy, fanDir.value);
};

const fanItemAngle = (index: number): number => {
  const count = fanSwatches.value.length;
  const mid = (count - 1) / 2;
  const step = count > 1 ? fanSpread.value / (count - 1) : 0;
  const base = FAN_BASE_ANGLES[fanDir.value] + fanBaseOffset.value;
  return base + (index - mid) * step;
};

const fanItemStyle = (index: number): Record<string, string | number> => {
  const count = fanSwatches.value.length;
  const mid = (count - 1) / 2;
  const base = FAN_BASE_ANGLES[fanDir.value] + fanBaseOffset.value;
  const angle = fanItemAngle(index);

  return {
    "--i": isOpen.value ? index : count - 1 - index,
    "--fan-z": String(count - Math.abs(index - mid)),
    "--fan-transform-open": `rotate(${angle.toFixed(2)}deg) translateX(${HINGE_GAP}px)`,
    "--fan-transform-closed": `rotate(${base.toFixed(2)}deg) translateX(${HINGE_GAP}px) scale(0.5)`,
  };
};

// ── Studio Variant (compositor WAAPI motion + Oola glass presets) ──

type StudioAnimPhase = "closed" | "unfolding" | "morphed" | "closing";

/** Gap between the host dock edge and the Studio surface. */
const STUDIO_DOCK_GAP = 12;

const studioPhase = ref<StudioAnimPhase>("closed");
const surfaceLeft = ref(VIEWPORT_GAP);
const surfaceTop = ref(VIEWPORT_GAP);
const surfaceMaxW = ref<number | null>(null);
const surfaceMaxH = ref<number | null>(null);

let studioAnims: Animation[] = [];
let studioResizeAnims: Animation[] = [];
let studioAnimTarget: 0 | 1 = 0;
let studioAnimToken = 0;
let studioResizeToken = 0;

const cancelWaapi = (): void => {
  for (const a of studioAnims) a.cancel();
  studioAnims = [];
};

const cancelResizeWaapi = (): void => {
  for (const a of studioResizeAnims) a.cancel();
  studioResizeAnims = [];
};

const cancelStudioAnimations = (): void => {
  cancelWaapi();
  cancelResizeWaapi();
  studioSurfaceRef.value?.style.removeProperty("transform-origin");
};

/** Host dock/navbar the trigger lives in (falls back to the trigger itself). */
const studioZ = ref<string | null>(null);

const studioAnchor = (): { bar: DOMRect | null; trigger: DOMRect } | null => {
  const trigger = triggerRef.value;
  if (!trigger) return null;
  const triggerRect = trigger.getBoundingClientRect();
  const host = trigger.closest(".vd-dock, .vd-navbar") as HTMLElement | null;
  const hostRect = host?.getBoundingClientRect();
  const bar =
    hostRect && hostRect.width > 40 && hostRect.height > 20 ? hostRect : null;
  // Sit one layer under the host dock so the unfolding line emerges from behind it.
  const hostZ = host ? Number.parseInt(getComputedStyle(host).zIndex, 10) : NaN;
  studioZ.value = Number.isFinite(hostZ) ? String(hostZ - 1) : null;
  return { bar, trigger: triggerRect };
};

/** Position `.vd-tc-studio-surface` flush against the dock edge and aligned to its trigger-side ending line. */
const positionStudio = (): void => {
  // Suspend repositioning while WAAPI entrance/exit or resize morph is actively in-flight.
  if (
    studioAnims.some((a) => a.playState === "running") ||
    studioResizeAnims.some((a) => a.playState === "running")
  ) {
    return;
  }
  const anchor = studioAnchor();
  if (!anchor) return;
  const { bar, trigger: rect } = anchor;

  if (props.direction === "auto") {
    autoDir.value = resolveAutoDirection(rect);
  }

  const dir = fanDir.value;
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const surfaceEl = studioSurfaceRef.value;
  const studioEl = studioRef.value;
  const full = isFullStudio.value;

  // Edge reference: the whole dock bar when available, otherwise the trigger.
  const edge = bar ?? rect;

  // Available viewport budget on the open side of the host dock so the panel
  // never collides with or floats away from a top, bottom, left, or right dock.
  const availW =
    dir === "left"
      ? Math.max(280, edge.left - STUDIO_DOCK_GAP - VIEWPORT_GAP)
      : dir === "right"
        ? Math.max(280, vw - edge.right - STUDIO_DOCK_GAP - VIEWPORT_GAP)
        : Math.max(280, vw - VIEWPORT_GAP * 2);
  const availH =
    dir === "up"
      ? Math.max(240, edge.top - STUDIO_DOCK_GAP - VIEWPORT_GAP)
      : dir === "down"
        ? Math.max(240, vh - edge.bottom - STUDIO_DOCK_GAP - VIEWPORT_GAP)
        : Math.max(240, vh - VIEWPORT_GAP * 2);

  surfaceMaxW.value = availW;
  surfaceMaxH.value = availH;
  if (studioEl) {
    studioEl.style.setProperty("--tc-surface-max-w", `${availW.toFixed(1)}px`);
    studioEl.style.setProperty("--tc-surface-max-h", `${availH.toFixed(1)}px`);
  }

  // CSS sizes the surface in rem (`74rem` / `28rem`), so mirror that scale here.
  const rem =
    Number.parseFloat(getComputedStyle(document.documentElement).fontSize) ||
    16;
  const targetWidth = Math.min(
    (full ? STUDIO_FULL_WIDTH_REM : STUDIO_COMPACT_WIDTH_REM) * rem,
    availW,
  );
  const rectHeight = surfaceEl?.getBoundingClientRect().height ?? 0;
  const rawHeight =
    rectHeight > 0 ? rectHeight : (surfaceEl?.offsetHeight ?? 0);
  const measuredHeight = Math.min(
    availH,
    rawHeight > (full ? 80 : 40)
      ? rawHeight
      : Math.min(full ? 680 : STUDIO_FALLBACK_HEIGHT, availH),
  );

  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const align = props.studioAlign;

  let left: number;
  let top: number;
  if (dir === "down" || dir === "up") {
    top =
      dir === "down"
        ? edge.bottom + STUDIO_DOCK_GAP
        : edge.top - measuredHeight - STUDIO_DOCK_GAP;
    if (align === "center") {
      const barCx = bar ? bar.left + bar.width / 2 : vw / 2;
      left = barCx - targetWidth / 2;
    } else if (align === "trigger") {
      left = cx > vw / 2 ? rect.right - targetWidth : rect.left;
    } else {
      const refCenter = bar ? bar.left + bar.width / 2 : vw / 2;
      const onRightHalf =
        bar && Math.abs(cx - refCenter) <= 2 ? cx > vw / 2 : cx >= refCenter;
      left = onRightHalf ? edge.right - targetWidth : edge.left;
    }
  } else {
    left =
      dir === "left"
        ? edge.left - targetWidth - STUDIO_DOCK_GAP
        : edge.right + STUDIO_DOCK_GAP;
    if (align === "center") {
      const barCy = bar ? bar.top + bar.height / 2 : vh / 2;
      top = barCy - measuredHeight / 2;
    } else if (align === "trigger") {
      top = cy > vh / 2 ? rect.bottom - measuredHeight : rect.top;
    } else {
      const refMiddle = bar ? bar.top + bar.height / 2 : vh / 2;
      const onBottomHalf = cy > refMiddle;
      top = onBottomHalf ? edge.bottom - measuredHeight : edge.top;
    }
  }

  const maxLeft = Math.max(VIEWPORT_GAP, vw - targetWidth - VIEWPORT_GAP);
  const maxTop =
    dir === "left" || dir === "right"
      ? Math.max(VIEWPORT_GAP, vh - measuredHeight - VIEWPORT_GAP)
      : Math.max(VIEWPORT_GAP, vh - VIEWPORT_GAP);
  surfaceLeft.value = clamp(left, VIEWPORT_GAP, maxLeft);
  surfaceTop.value = clamp(top, VIEWPORT_GAP, maxTop);
};

const FIBONACCI_SPEEDS: readonly StudioMotionSpeed[] = [1, 2, 3, 5];

const resolveMotionSpeed = (): number => {
  const s = props.studioMotionSpeed;
  return FIBONACCI_SPEEDS.includes(s) ? s : 1;
};

/** Damped physical spring sampled into a CSS `linear()` easing (subtle ~0.6% settle). */
const springEasing = (() => {
  const samples: string[] = [];
  const zeta = 0.74;
  const omega = 11;
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const v =
      i === N
        ? 1
        : 1 -
          Math.exp(-zeta * omega * t) *
            (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t));
    samples.push(v.toFixed(4));
  }
  return `linear(${samples.join(", ")})`;
})();

const EASE_OUT_SILK = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_IN_CRISP = "cubic-bezier(0.32, 0, 0.67, 0)";

interface WaapiTrack {
  el: Element;
  keyframes: Keyframe[];
  options: KeyframeAnimationOptions;
}

/**
 * Compositor-only WAAPI tracks (`transform`, `opacity`, `clip-path`).
 * Surface and backdrop share the exact same clock so the screen never un-dims
 * ahead of the panel, and the surface stays a cohesive glass card throughout.
 */
const buildStudioTracks = (
  variant: StudioMotion,
  opening: boolean,
): WaapiTrack[] | null => {
  const surface = studioSurfaceRef.value;
  const trigger = triggerRef.value;
  if (!surface || !trigger) return null;
  const speed = resolveMotionSpeed();
  const backdrop = studioRef.value?.querySelector(".tc-studio-backdrop");
  const s = surface.getBoundingClientRect();
  const t = trigger.getBoundingClientRect();
  const dir = fanDir.value;
  const radius =
    Number.parseFloat(getComputedStyle(surface).borderTopLeftRadius) || 24;
  const vertical = dir === "down" || dir === "up";
  /** Unit vector pointing from the dock towards the panel. */
  const away =
    dir === "down"
      ? [0, 1]
      : dir === "up"
        ? [0, -1]
        : dir === "right"
          ? [1, 0]
          : [-1, 0];
  const shift = (px: number): string =>
    `translate(${(-away[0]! * px).toFixed(1)}px, ${(-away[1]! * px).toFixed(1)}px)`;

  const ox = clamp(
    t.left + t.width / 2 - s.left,
    radius,
    Math.max(radius, s.width - radius),
  );
  const oy = clamp(
    t.top + t.height / 2 - s.top,
    radius,
    Math.max(radius, s.height - radius),
  );

  const tracks: WaapiTrack[] = [];
  let duration: number;
  let easing: string;

  if (variant === "hinge") {
    duration = opening ? 360 : 200;
    easing = opening ? EASE_OUT_SILK : EASE_IN_CRISP;
    const edgeOrigin =
      dir === "down"
        ? `${ox.toFixed(1)}px 0px`
        : dir === "up"
          ? `${ox.toFixed(1)}px 100%`
          : dir === "right"
            ? `0px ${oy.toFixed(1)}px`
            : `100% ${oy.toFixed(1)}px`;
    surface.style.transformOrigin = edgeOrigin;
    const startScale = opening
      ? vertical
        ? "scale(0.965, 0.88)"
        : "scale(0.88, 0.965)"
      : vertical
        ? "scale(0.98, 0.92)"
        : "scale(0.92, 0.98)";
    const startShift = shift(opening ? 10 : 8);
    tracks.push({
      el: surface,
      keyframes: opening
        ? [
            { transform: `${startShift} ${startScale}`, opacity: 0 },
            { opacity: 1, offset: 0.45 },
            { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1 },
          ]
        : [
            { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1 },
            { transform: `${startShift} ${startScale}`, opacity: 0 },
          ],
      options: { duration, easing },
    });
  } else if (variant === "wipe") {
    duration = opening ? 390 : 230;
    easing = opening ? EASE_OUT_SILK : EASE_IN_CRISP;
    const strip = 14;
    const h = Math.max(strip + 1, s.height);
    const w = Math.max(strip + 1, s.width);
    const clipped =
      dir === "down"
        ? `inset(0px 0px ${(h - strip).toFixed(1)}px 0px round ${radius}px)`
        : dir === "up"
          ? `inset(${(h - strip).toFixed(1)}px 0px 0px 0px round ${radius}px)`
          : dir === "right"
            ? `inset(0px ${(w - strip).toFixed(1)}px 0px 0px round ${radius}px)`
            : `inset(0px 0px 0px ${(w - strip).toFixed(1)}px round ${radius}px)`;
    const full = `inset(0px 0px 0px 0px round ${radius}px)`;
    tracks.push({
      el: surface,
      keyframes: opening
        ? [
            { clipPath: clipped, transform: shift(10), opacity: 0 },
            { opacity: 1, offset: 0.25 },
            { clipPath: full, transform: "translate(0px, 0px)", opacity: 1 },
          ]
        : [
            { clipPath: full, transform: "translate(0px, 0px)", opacity: 1 },
            { opacity: 0.85, offset: 0.4 },
            { clipPath: clipped, transform: shift(8), opacity: 0 },
          ],
      options: { duration, easing },
    });
  } else if (variant === "scale" || variant === "spring") {
    const spring = variant === "spring";
    duration = opening ? (spring ? 470 : 290) : 180;
    easing = opening ? (spring ? springEasing : EASE_OUT_SILK) : EASE_IN_CRISP;
    surface.style.transformOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
    const from = opening ? (spring ? 0.86 : 0.92) : 0.95;
    tracks.push({
      el: surface,
      keyframes: opening
        ? [
            { transform: `scale(${from})`, opacity: 0 },
            { opacity: 1, offset: spring ? 0.32 : 0.45 },
            { transform: "scale(1)", opacity: 1 },
          ]
        : [
            { transform: "scale(1)", opacity: 1 },
            { transform: `scale(${from})`, opacity: 0 },
          ],
      options: { duration, easing },
    });
  } else {
    duration = opening ? 260 : 170;
    easing = opening ? EASE_OUT_SILK : EASE_IN_CRISP;
    const dist = opening ? (vertical ? 14 : 18) : vertical ? 10 : 12;
    tracks.push({
      el: surface,
      keyframes: opening
        ? [
            { transform: shift(dist), opacity: 0 },
            { transform: "translate(0px, 0px)", opacity: 1 },
          ]
        : [
            { transform: "translate(0px, 0px)", opacity: 1 },
            { transform: shift(dist), opacity: 0 },
          ],
      options: { duration, easing },
    });
  }

  if (backdrop && isFullStudio.value) {
    tracks.push({
      el: backdrop,
      keyframes: opening
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ opacity: 1 }, { opacity: 0 }],
      options: { duration, easing: opening ? "ease-out" : "linear" },
    });
  }

  for (const tr of tracks) {
    tr.options = {
      ...tr.options,
      duration: (tr.options.duration as number) * speed,
      fill: "both",
    };
  }
  return tracks;
};

const finishWaapi = async (target: 0 | 1, token: number): Promise<void> => {
  if (token !== studioAnimToken) return;
  studioPhase.value = target === 1 ? "morphed" : "closed";
  // Let the resting phase classes land before dropping the filled frames.
  await nextTick();
  if (token !== studioAnimToken) return;
  cancelWaapi();
  studioSurfaceRef.value?.style.removeProperty("transform-origin");
  if (target === 1) void nextTick(() => positionStudio());
};

const runStudioWaapi = (variant: StudioMotion, target: 0 | 1): void => {
  cancelResizeWaapi();
  const token = ++studioAnimToken;
  const running = studioAnims.some((a) => a.playState === "running");

  // Interrupted mid-flight: reverse in place so the motion never jumps.
  if (running && studioAnimTarget !== target) {
    studioAnimTarget = target;
    studioPhase.value = target === 1 ? "unfolding" : "closing";
    for (const a of studioAnims) a.reverse();
    void Promise.all(studioAnims.map((a) => a.finished))
      .then(() => finishWaapi(target, token))
      .catch(() => {});
    return;
  }

  cancelWaapi();
  const surface = studioSurfaceRef.value;
  const instant =
    reducedMotion.value ||
    motionOff.value ||
    !surface ||
    typeof surface.animate !== "function";
  if (instant) {
    studioAnimTarget = target;
    void finishWaapi(target, token);
    return;
  }

  const tracks = buildStudioTracks(variant, target === 1);
  if (!tracks) {
    void finishWaapi(target, token);
    return;
  }
  studioAnimTarget = target;
  studioPhase.value = target === 1 ? "unfolding" : "closing";
  studioAnims = tracks.map((tr) => tr.el.animate(tr.keyframes, tr.options));
  void Promise.all(studioAnims.map((a) => a.finished))
    .then(() => finishWaapi(target, token))
    .catch(() => {});
};

const playStudioUnfold = (): void => {
  runStudioWaapi(props.studioMotion, 1);
};

const playStudioFold = (): void => {
  runStudioWaapi(props.studioMotion, 0);
};

/** Smooth WAAPI transition when switching Full ↔ Compact while open, matching active `studioMotion`. */
const playStudioSizeMorph = (
  fromRect: DOMRect,
  wasFull: boolean,
  nowFull: boolean,
): void => {
  const surface = studioSurfaceRef.value;
  if (!surface || typeof surface.animate !== "function") return;
  const toRect = surface.getBoundingClientRect();
  if (
    Math.abs(fromRect.width - toRect.width) < 1 &&
    Math.abs(fromRect.height - toRect.height) < 1
  ) {
    return;
  }

  cancelResizeWaapi();
  const token = ++studioResizeToken;
  const speed = resolveMotionSpeed();
  const seq = props.studioMotion;

  const dx = fromRect.left - toRect.left;
  const dy = fromRect.top - toRect.top;
  const sx = fromRect.width / Math.max(1, toRect.width);
  const sy = fromRect.height / Math.max(1, toRect.height);

  let duration: number;
  let easing: string;
  let keyframes: Keyframe[];

  if (seq === "spring") {
    duration = 440;
    easing = springEasing;
    surface.style.transformOrigin = "0px 0px";
    keyframes = [
      {
        transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
      },
      { transform: "translate(0px, 0px) scale(1, 1)" },
    ];
  } else if (seq === "scale" || seq === "hinge") {
    duration = seq === "hinge" ? 340 : 300;
    easing = EASE_OUT_SILK;
    surface.style.transformOrigin = "0px 0px";
    keyframes = [
      {
        transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
      },
      { transform: "translate(0px, 0px) scale(1, 1)" },
    ];
  } else if (seq === "wipe") {
    duration = 350;
    easing = EASE_OUT_SILK;
    const radius =
      Number.parseFloat(getComputedStyle(surface).borderTopLeftRadius) || 24;
    if (nowFull) {
      const topI = Math.max(0, fromRect.top - toRect.top);
      const rightI = Math.max(0, toRect.right - fromRect.right);
      const bottomI = Math.max(0, toRect.bottom - fromRect.bottom);
      const leftI = Math.max(0, fromRect.left - toRect.left);
      keyframes = [
        {
          clipPath: `inset(${topI.toFixed(1)}px ${rightI.toFixed(1)}px ${bottomI.toFixed(1)}px ${leftI.toFixed(1)}px round ${radius}px)`,
        },
        { clipPath: `inset(0px 0px 0px 0px round ${radius}px)` },
      ];
    } else {
      surface.style.transformOrigin = "0px 0px";
      keyframes = [
        {
          transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
        },
        { transform: "translate(0px, 0px) scale(1, 1)" },
      ];
    }
  } else {
    // rise: gentle directional drift + opacity settle
    duration = 240;
    easing = EASE_OUT_SILK;
    const dir = fanDir.value;
    const driftX = dir === "right" ? -10 : dir === "left" ? 10 : 0;
    const driftY = dir === "down" ? -10 : dir === "up" ? 10 : 0;
    keyframes = [
      { transform: `translate(${driftX}px, ${driftY}px)`, opacity: 0.4 },
      { transform: "translate(0px, 0px)", opacity: 1 },
    ];
  }

  const scaledDuration = duration * speed;
  const anims: Animation[] = [
    surface.animate(keyframes, {
      duration: scaledDuration,
      easing,
      fill: "both",
    }),
  ];

  const body = surface.querySelector(".tc-studio-body");
  if (body) {
    anims.push(
      body.animate([{ opacity: 0.28 }, { opacity: 1 }], {
        duration: Math.round(scaledDuration * 0.65),
        easing: "ease-out",
        fill: "both",
      }),
    );
  }

  const backdrop = studioRef.value?.querySelector(".tc-studio-backdrop");
  if (backdrop && wasFull !== nowFull) {
    anims.push(
      backdrop.animate(
        [{ opacity: wasFull ? 1 : 0 }, { opacity: nowFull ? 1 : 0 }],
        { duration: scaledDuration, easing: "ease-out", fill: "both" },
      ),
    );
  }

  studioResizeAnims = anims;
  void Promise.all(anims.map((a) => a.finished))
    .then(() => {
      if (token !== studioResizeToken) return;
      cancelResizeWaapi();
      surface.style.removeProperty("transform-origin");
    })
    .catch(() => {});
};

const studioRootStyle = computed<Record<string, string>>(() => {
  const style: Record<string, string> = {
    "--tc-surface-left": `${surfaceLeft.value.toFixed(2)}px`,
    "--tc-surface-top": `${surfaceTop.value.toFixed(2)}px`,
  };
  if (surfaceMaxW.value !== null) {
    style["--tc-surface-max-w"] = `${surfaceMaxW.value.toFixed(1)}px`;
  }
  if (surfaceMaxH.value !== null) {
    style["--tc-surface-max-h"] = `${surfaceMaxH.value.toFixed(1)}px`;
  }
  if (studioZ.value !== null) style["--tc-studio-z"] = studioZ.value;
  return style;
});

const primaryRosetteOptions = computed(() =>
  fanSwatches.value.map((c) => ({
    value: c.key,
    label: c.name,
    color: c.color,
  })),
);

const neutralRosetteOptions = computed(() =>
  NEUTRAL_COLORS.map((c) => ({
    value: c.key,
    label: c.name,
    color: c.color,
  })),
);

const activeMotionIndex = computed(() => {
  const idx = STUDIO_MOTION_STOPS.findIndex((m) => m.key === motionMode.value);
  return idx >= 0 ? idx : 2;
});

const isDraggingSlider = ref(false);

const pickMotionFromPointer = (clientX: number): void => {
  const track = sliderTrackRef.value;
  if (!track) return;
  const rect = track.getBoundingClientRect();
  if (rect.width <= 0) return;
  const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
  const idx = Math.round(ratio * (STUDIO_MOTION_STOPS.length - 1));
  const target = STUDIO_MOTION_STOPS[idx];
  if (target && target.key !== motionMode.value) {
    setMotionMode(target.key);
  }
};

const onSliderPointerDown = (event: PointerEvent): void => {
  if ((event.target as HTMLElement | null)?.closest("button")) return;
  isDraggingSlider.value = true;
  pickMotionFromPointer(event.clientX);
};

const onWindowPointerMove = (event: PointerEvent): void => {
  if (!isDraggingSlider.value) return;
  pickMotionFromPointer(event.clientX);
};

const onWindowPointerUp = (): void => {
  isDraggingSlider.value = false;
};

const onRadioGroupKeydown = <T,>(
  event: KeyboardEvent,
  items: readonly T[],
  currentIndex: number,
  onPick: (item: T) => void,
): void => {
  if (items.length === 0) return;
  let nextIdx = -1;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    nextIdx = (Math.max(0, currentIndex) + 1) % items.length;
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    nextIdx = (Math.max(0, currentIndex) - 1 + items.length) % items.length;
  } else if (event.key === "Home") {
    nextIdx = 0;
  } else if (event.key === "End") {
    nextIdx = items.length - 1;
  }
  if (nextIdx < 0) return;
  event.preventDefault();
  const chosen = items[nextIdx];
  if (chosen !== undefined) onPick(chosen);
  const group = event.currentTarget as HTMLElement | null;
  const buttons = group?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
  buttons?.[nextIdx]?.focus();
};

const previewSwatch = (key: string): void => {
  if (!isOpen.value || !props.preview) return;
  hoverKey.value = key;
  applyPrimary(key);
};

const clearPreview = (): void => {
  if (!isOpen.value || !props.preview) return;
  if (isSwatches.value && finalized.value) return;
  hoverKey.value = null;
  applyPrimary(snapshotPrimary.value);
};

const previewNeutralSwatch = (key: string): void => {
  if (!isOpen.value || !props.preview) return;
  hoverNeutralKey.value = key;
  applyNeutral(key);
};

const clearNeutralPreview = (): void => {
  if (!isOpen.value || !props.preview) return;
  hoverNeutralKey.value = null;
  applyNeutral(snapshotNeutral.value);
};

const onFanPointerLeave = (event: MouseEvent): void => {
  const related = event.relatedTarget;
  if (related instanceof Node && fanRef.value?.contains(related)) return;
  clearPreview();
};

const selectSwatch = (key: string): void => {
  applyPrimary(key);
  emit("select:primary", key);
  finalized.value = true;
  hoverKey.value = null;
  isOpen.value = false;
};

const selectStudioPrimary = (key: string): void => {
  applyPrimary(key);
  emit("select:primary", key);
  snapshotPrimary.value = key;
  hoverKey.value = null;
};

const open = (): void => {
  if (usesHingedChrome.value) {
    snapshotPrimary.value = activePrimary.value;
    snapshotNeutral.value = activeNeutral.value;
    finalized.value = false;
    hoverKey.value = null;
    hoverNeutralKey.value = null;
  }
  isOpen.value = true;

  if (isStudio.value) {
    positionStudio();
    void nextTick(() => {
      positionStudio();
      playStudioUnfold();
    });
  }
};

const close = (): void => {
  if (
    usesHingedChrome.value &&
    isOpen.value &&
    !finalized.value &&
    props.preview &&
    hoverKey.value !== null
  ) {
    applyPrimary(snapshotPrimary.value);
  } else if (
    isSwatches.value &&
    isOpen.value &&
    !finalized.value &&
    props.preview
  ) {
    applyPrimary(snapshotPrimary.value);
  }
  if (
    isStudio.value &&
    isOpen.value &&
    props.preview &&
    hoverNeutralKey.value !== null
  ) {
    applyNeutral(snapshotNeutral.value);
  }
  hoverKey.value = null;
  hoverNeutralKey.value = null;
  isDraggingSlider.value = false;

  const wasOpen = isOpen.value;
  isOpen.value = false;

  if (isStudio.value && wasOpen) {
    playStudioFold();
  }
};

const toggle = (): void => {
  isOpen.value ? close() : open();
};

useClickOutside([panelRef, fanRef, studioRef, triggerRef], close, isOpen);

const onFont = (event: Event): void => {
  setFont((event.target as HTMLSelectElement).value);
};

const onKeydown = (event: KeyboardEvent): void => {
  if (event.key === "Escape" && isOpen.value) close();
};

const reposition = (): void => {
  if (isSwatches.value) {
    positionFan();
    return;
  }
  if (isStudio.value) {
    positionStudio();
    return;
  }
  positionPanel();
};

const onReposition = (): void => {
  reposition();
};

watch(isOpen, async (opened) => {
  if (opened) {
    await nextTick();
    reposition();
  }
});

watch(fanDir, () => {
  if (usesHingedChrome.value && isOpen.value) reposition();
});

watch(
  () => props.studioAlign,
  () => {
    if (isStudio.value && isOpen.value) positionStudio();
  },
);

watch(
  () => props.favicon,
  () => {
    syncFaviconInstaller();
  },
);

onMounted(() => {
  syncFaviconInstaller();
  const storedSize = readStoredStudioSize();
  if (storedSize !== null) {
    localStudioSize.value = storedSize;
    if (storedSize !== props.studioSize) {
      emit("update:studioSize", storedSize);
    }
  }
  window.addEventListener("keydown", onKeydown);
  window.addEventListener("vd:open-customizer", open);
  window.addEventListener("resize", onReposition);
  window.addEventListener("pointermove", onWindowPointerMove);
  window.addEventListener("pointerup", onWindowPointerUp);
  if (usesHingedChrome.value) {
    window.addEventListener("scroll", onReposition, true);
    void nextTick(() => reposition());
  }
});

onUnmounted(() => {
  stopFavicon?.();
  stopFavicon = null;
  if (copyTimer !== null) {
    clearTimeout(copyTimer);
    copyTimer = null;
  }
  cancelStudioAnimations();
  window.removeEventListener("keydown", onKeydown);
  window.removeEventListener("vd:open-customizer", open);
  window.removeEventListener("resize", onReposition);
  window.removeEventListener("scroll", onReposition, true);
  window.removeEventListener("pointermove", onWindowPointerMove);
  window.removeEventListener("pointerup", onWindowPointerUp);
});

defineExpose({ open, close, toggle });
</script>

<template>
  <div class="vd-theme-customizer" :class="{ 'is-open': isOpen }">
    <button
      ref="triggerRef"
      type="button"
      class="vd-theme-customizer-trigger"
      data-theme-customizer-trigger
      :aria-label="isSwatches ? 'Choose theme color' : 'Open theme customizer'"
      :aria-expanded="isOpen"
      @click="toggle"
    >
      <span
        v-if="usesHingedChrome"
        class="tc-trigger-icon-stack"
        aria-hidden="true"
      >
        <VdIcon name="swatches" class="tc-trigger-icon-outline" />
        <VdIcon name="swatches" filled class="tc-trigger-icon-fill" />
      </span>
      <VdIcon v-else name="palette" />
    </button>

    <Teleport v-if="isSwatches" to="body">
      <div
        ref="fanRef"
        class="vd-theme-customizer-fan"
        :class="[`fan-${fanDir}`, { 'is-open': isOpen }]"
        role="listbox"
        aria-label="Primary color"
        @mouseleave="onFanPointerLeave"
      >
        <button
          v-for="(c, i) in fanSwatches"
          :key="c.key"
          type="button"
          class="tc-fan-item"
          :class="{
            'is-active': activePrimary === c.key,
            'is-hovered': hoverKey === c.key,
          }"
          :data-color="c.key"
          :style="fanItemStyle(i)"
          role="option"
          :aria-selected="activePrimary === c.key"
          :aria-label="c.name"
          @mouseenter="previewSwatch(c.key)"
          @click="selectSwatch(c.key)"
        >
          <span class="tc-fan-label">{{ c.name }}</span>
          <span
            class="tc-fan-swatch"
            :style="{ '--vd-swatch-color': c.color }"
          ></span>
        </button>
      </div>
    </Teleport>

    <Teleport v-else-if="isStudio" to="body">
      <div
        ref="studioRef"
        class="vd-theme-customizer-studio"
        :class="[
          `fan-${fanDir}`,
          `phase-${studioPhase}`,
          `size-${localStudioSize}`,
          `glass-${studioGlass}`,
          `motion-${studioMotion}`,
          {
            'is-open': isOpen,
            'is-visible': isOpen || studioPhase === 'closing',
          },
        ]"
        :style="studioRootStyle"
        role="dialog"
        :aria-label="title"
      >
        <div
          class="tc-studio-backdrop"
          :class="{ 'is-active': isOpen && isFullStudio }"
          @click="close"
        ></div>

        <!-- Cohesive frosted glass surface driven by compositor WAAPI motion -->
        <div ref="studioSurfaceRef" class="vd-tc-studio-surface">
          <div class="tc-studio-inner">
            <div class="tc-studio-header">
              <div class="tc-studio-title-wrap">
                <VdIcon name="swatches" class="tc-studio-title-icon" />
                <div>
                  <h3 class="tc-studio-title">{{ title }}</h3>
                  <p v-if="isFullStudio" class="tc-studio-subtitle">
                    Live palette, surface temperature, typography, geometry
                    &amp; Fibonacci motion
                  </p>
                </div>
              </div>

              <div class="tc-studio-header-actions">
                <div
                  v-if="showScheme"
                  class="tc-studio-seg tc-studio-seg-scheme"
                  role="radiogroup"
                  aria-label="Color scheme"
                  @keydown="
                    onRadioGroupKeydown(
                      $event,
                      STUDIO_SCHEME_OPTIONS,
                      STUDIO_SCHEME_OPTIONS.findIndex(
                        (s) => s.key === activeThemeMode,
                      ),
                      (s) => setSchemeChoice(s.key),
                    )
                  "
                >
                  <button
                    v-for="s in STUDIO_SCHEME_OPTIONS"
                    :key="s.key"
                    type="button"
                    role="radio"
                    class="tc-studio-seg-btn tc-studio-scheme-btn"
                    :class="{ 'is-active': activeThemeMode === s.key }"
                    :data-scheme="s.key"
                    :aria-checked="activeThemeMode === s.key"
                    :aria-label="s.ariaLabel"
                    :title="s.ariaLabel"
                    :tabindex="activeThemeMode === s.key ? 0 : -1"
                    @click="setSchemeChoice(s.key)"
                  >
                    <VdIcon :name="s.icon" size="sm" />
                    <span v-if="isFullStudio">{{ s.label }}</span>
                  </button>
                </div>

                <div
                  class="tc-studio-seg"
                  role="radiogroup"
                  aria-label="Studio layout"
                >
                  <button
                    type="button"
                    role="radio"
                    class="tc-studio-seg-btn"
                    :class="{ 'is-active': isFullStudio }"
                    data-studio-size="full"
                    :aria-checked="isFullStudio"
                    @click="setStudioSize('full')"
                  >
                    Full
                  </button>
                  <button
                    type="button"
                    role="radio"
                    class="tc-studio-seg-btn"
                    :class="{ 'is-active': !isFullStudio }"
                    data-studio-size="compact"
                    :aria-checked="!isFullStudio"
                    @click="setStudioSize('compact')"
                  >
                    Compact
                  </button>
                </div>

                <button
                  v-if="copyable"
                  type="button"
                  class="tc-studio-action-btn"
                  :class="{ 'is-copied': isCopied }"
                  data-studio-copy
                  aria-label="Copy theme configuration"
                  title="Copy setThemeDefaults(...) snippet"
                  @click="copyThemeConfig"
                >
                  <VdIcon :name="isCopied ? 'check' : 'copy'" size="sm" />
                  <span v-if="isFullStudio">{{
                    isCopied ? "Copied" : "Copy"
                  }}</span>
                </button>
                <span class="vd-visually-hidden" aria-live="polite">{{
                  isCopied ? "Copied theme configuration" : ""
                }}</span>

                <button
                  type="button"
                  class="tc-studio-action-btn"
                  data-studio-reset
                  aria-label="Reset to defaults"
                  title="Reset to defaults"
                  @click="reset"
                >
                  <VdIcon name="reset" size="sm" />
                  <span v-if="isFullStudio">Reset</span>
                </button>

                <button
                  type="button"
                  class="tc-studio-icon-btn"
                  data-studio-close
                  aria-label="Close theme customizer"
                  @click="close"
                >
                  <VdIcon name="close" size="sm" />
                </button>
              </div>
            </div>

            <div class="tc-studio-body">
              <!-- 1 & 2. Named Color System Section (Unified | Split + Open Color | Fibonacci + Twin Dials) -->
              <div class="tc-studio-section tc-studio-section-colors">
                <div class="tc-studio-section-head tc-studio-colors-head">
                  <div class="tc-studio-colors-title-group">
                    <span class="tc-studio-label">Color System</span>
                    <span
                      v-if="activePrimaryMode === 'split'"
                      class="tc-studio-split-pair"
                      data-split-readout
                    >
                      <span
                        class="tc-studio-split-chip"
                        title="Light theme primary"
                      >
                        <VdIcon name="sun" size="sm" />
                        <i
                          class="tc-studio-mini-dot"
                          :style="{ '--vd-swatch-color': splitLightDef.color }"
                          aria-hidden="true"
                        ></i>
                        {{ splitLightDef.name }}
                      </span>
                      <span class="tc-studio-split-sep" aria-hidden="true"
                        >·</span
                      >
                      <span
                        class="tc-studio-split-chip"
                        title="Dark theme primary"
                      >
                        <VdIcon name="moon" size="sm" />
                        <i
                          class="tc-studio-mini-dot"
                          :style="{ '--vd-swatch-color': splitDarkDef.color }"
                          aria-hidden="true"
                        ></i>
                        {{ splitDarkDef.name }}
                      </span>
                    </span>
                  </div>

                  <div class="tc-studio-colors-toggles">
                    <div
                      v-if="showPrimaryMode"
                      class="tc-studio-seg"
                      role="radiogroup"
                      aria-label="Primary color scope"
                    >
                      <button
                        type="button"
                        role="radio"
                        class="tc-studio-seg-btn"
                        :class="{
                          'is-active': activePrimaryMode === 'unified',
                        }"
                        data-primary-mode="unified"
                        :aria-checked="activePrimaryMode === 'unified'"
                        title="Use one primary color across Light and Dark modes"
                        @click="setPrimaryModeChoice('unified')"
                      >
                        Unified
                      </button>
                      <button
                        type="button"
                        role="radio"
                        class="tc-studio-seg-btn"
                        :class="{ 'is-active': activePrimaryMode === 'split' }"
                        data-primary-mode="split"
                        :aria-checked="activePrimaryMode === 'split'"
                        title="Keep separate primary colors for Light and Dark modes"
                        @click="setPrimaryModeChoice('split')"
                      >
                        Split
                      </button>
                    </div>

                    <div
                      v-if="showPalette && paletteList.length > 1"
                      class="tc-studio-seg"
                      role="radiogroup"
                      aria-label="Color palette"
                    >
                      <button
                        v-for="p in paletteList"
                        :key="p.key"
                        type="button"
                        role="radio"
                        class="tc-studio-seg-btn"
                        :class="{ 'is-active': prefs.palette === p.key }"
                        :data-palette="p.key"
                        :aria-checked="prefs.palette === p.key"
                        @click="setPalette(p.key as Palette)"
                      >
                        {{ p.name }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- FULL MODE: twin blade rosettes -->
                <div v-if="isFullStudio" class="tc-studio-rosettes">
                  <div class="tc-studio-rosette-col">
                    <VdColorRosette
                      shape="blade"
                      ariaLabel="Primary color"
                      :legend="`Primary · ${fanSwatches.length}`"
                      :options="primaryRosetteOptions"
                      :model-value="activePrimary"
                      :hovered="hoverKey"
                      @update:model-value="selectStudioPrimary"
                      @hover="previewSwatch"
                      @leave="clearPreview"
                    />
                  </div>
                  <div class="tc-studio-rosette-col">
                    <VdColorRosette
                      shape="blade"
                      ariaLabel="Neutral color"
                      :legend="`Neutral · ${NEUTRAL_COLORS.length}`"
                      :options="neutralRosetteOptions"
                      :model-value="activeNeutral"
                      :hovered="hoverNeutralKey"
                      @update:model-value="setNeutral"
                      @hover="previewNeutralSwatch"
                      @leave="clearNeutralPreview"
                    />
                  </div>
                </div>

                <!-- COMPACT MODE: twin dot rosettes -->
                <div v-else class="tc-studio-wheels-compact">
                  <div class="tc-studio-wheel-col">
                    <VdColorRosette
                      shape="dot"
                      ariaLabel="Primary color"
                      legend="Primary"
                      :options="primaryRosetteOptions"
                      :model-value="activePrimary"
                      :hovered="hoverKey"
                      @update:model-value="selectStudioPrimary"
                      @hover="previewSwatch"
                      @leave="clearPreview"
                    />
                  </div>
                  <div class="tc-studio-wheel-col">
                    <VdColorRosette
                      shape="dot"
                      ariaLabel="Neutral color"
                      legend="Neutral"
                      :options="neutralRosetteOptions"
                      :model-value="activeNeutral"
                      :hovered="hoverNeutralKey"
                      @update:model-value="setNeutral"
                      @hover="previewNeutralSwatch"
                      @leave="clearNeutralPreview"
                    />
                  </div>
                </div>
              </div>

              <!-- Lower Deck: Typography + Border Radius + Motion -->
              <div class="tc-studio-lower-deck">
                <!-- 3. Typography Specimen Rectangles -->
                <div
                  v-if="showFont && fontList.length > 0"
                  class="tc-studio-section"
                >
                  <div class="tc-studio-section-head">
                    <span class="tc-studio-label">Typography</span>
                    <span class="tc-studio-active-readout">{{
                      fontList.find((f) => f.key === prefs.font)?.name ??
                      prefs.font
                    }}</span>
                  </div>
                  <div
                    class="tc-studio-cards tc-studio-cards-font"
                    role="radiogroup"
                    aria-label="Font family"
                    @keydown="
                      onRadioGroupKeydown(
                        $event,
                        fontList,
                        fontList.findIndex((f) => f.key === prefs.font),
                        (f) => setFont(f.key),
                      )
                    "
                  >
                    <button
                      v-for="(f, i) in fontList"
                      :key="f.key"
                      type="button"
                      role="radio"
                      class="vd-tc-studio-card"
                      :class="{ 'is-active': prefs.font === f.key }"
                      :data-font-option="f.key"
                      :aria-checked="prefs.font === f.key"
                      :aria-label="f.name"
                      :tabindex="
                        prefs.font === f.key ||
                        (i === 0 && !fontList.some((x) => x.key === prefs.font))
                          ? 0
                          : -1
                      "
                      @click="setFont(f.key)"
                    >
                      <span
                        class="tc-studio-card-aa"
                        :style="{ fontFamily: fontPreviewStack(f) }"
                        aria-hidden="true"
                        >Aa</span
                      >
                      <span
                        v-if="isFullStudio"
                        class="tc-studio-font-sample"
                        :style="{ fontFamily: fontPreviewStack(f) }"
                        aria-hidden="true"
                        >Sphinx · 0128</span
                      >
                      <span class="tc-studio-card-caption">{{ f.name }}</span>
                    </button>
                  </div>
                </div>

                <!-- 3b. Icon Pack Selector -->
                <div
                  v-if="showIconPack && iconPackList.length > 1"
                  class="tc-studio-section"
                >
                  <div class="tc-studio-section-head">
                    <span class="tc-studio-label">Icon Pack</span>
                    <span class="tc-studio-active-readout">{{
                      iconPackList.find((p) => p.key === activeIconPackKey)
                        ?.name ?? activeIconPackKey
                    }}</span>
                  </div>
                  <div
                    class="tc-studio-cards tc-studio-cards-icons"
                    role="radiogroup"
                    aria-label="Icon pack"
                    @keydown="
                      onRadioGroupKeydown(
                        $event,
                        iconPackList,
                        iconPackList.findIndex(
                          (p) => p.key === activeIconPackKey,
                        ),
                        (p) => setIconPackChoice(p.key),
                      )
                    "
                  >
                    <button
                      v-for="(pack, i) in iconPackList"
                      :key="pack.key"
                      type="button"
                      role="radio"
                      class="vd-tc-studio-card"
                      :class="{ 'is-active': activeIconPackKey === pack.key }"
                      :data-icon-pack-option="pack.key"
                      :aria-checked="activeIconPackKey === pack.key"
                      :aria-label="pack.name"
                      :tabindex="
                        activeIconPackKey === pack.key ||
                        (i === 0 &&
                          !iconPackList.some(
                            (x) => x.key === activeIconPackKey,
                          ))
                          ? 0
                          : -1
                      "
                      @click="setIconPackChoice(pack.key)"
                    >
                      <span class="tc-studio-icon-preview" aria-hidden="true">
                        <VdIcon
                          :name="pack.previewIcon ?? 'sparkles'"
                          :pack="pack.key"
                          size="sm"
                        />
                      </span>
                      <span class="tc-studio-card-caption">{{
                        pack.name
                      }}</span>
                    </button>
                  </div>
                </div>

                <!-- 4. Border Radius Specimen Rectangles -->
                <div class="tc-studio-section">
                  <div class="tc-studio-section-head">
                    <span class="tc-studio-label">Border Radius</span>
                    <span class="tc-studio-active-readout"
                      >{{ prefs.radius }}rem</span
                    >
                  </div>
                  <div
                    class="tc-studio-cards tc-studio-cards-radius"
                    role="radiogroup"
                    aria-label="Border radius"
                    @keydown="
                      onRadioGroupKeydown(
                        $event,
                        RADIUS_OPTIONS,
                        RADIUS_OPTIONS.indexOf(prefs.radius),
                        (r) => setRadius(r),
                      )
                    "
                  >
                    <button
                      v-for="r in RADIUS_OPTIONS"
                      :key="r"
                      type="button"
                      role="radio"
                      class="vd-tc-studio-card"
                      :class="{ 'is-active': prefs.radius === r }"
                      :data-radius="r"
                      :aria-checked="prefs.radius === r"
                      :aria-label="`Radius ${r}`"
                      :tabindex="prefs.radius === r ? 0 : -1"
                      @click="setRadius(r as RadiusOption)"
                    >
                      <span
                        v-if="isFullStudio"
                        class="tc-studio-radius-demo"
                        aria-hidden="true"
                      >
                        <span
                          class="tc-studio-radius-frame"
                          :style="{
                            borderRadius: `calc(${r} * 1.45rem)`,
                          }"
                        >
                          <span
                            class="tc-studio-radius-pill"
                            :style="{
                              borderRadius: `calc(${r} * 1.1rem)`,
                            }"
                          ></span>
                        </span>
                      </span>
                      <span
                        v-else
                        class="tc-studio-radius-specimen"
                        aria-hidden="true"
                      >
                        <span
                          class="tc-studio-radius-corner"
                          :style="{
                            borderTopLeftRadius: `calc(${r} * 1.65rem)`,
                          }"
                        ></span>
                      </span>
                      <span class="tc-studio-card-caption">{{
                        isFullStudio
                          ? RADIUS_LABELS[r]
                          : RADIUS_COMPACT_LABELS[r]
                      }}</span>
                    </button>
                  </div>
                </div>

                <!-- 5. Motion Tempo Slider + Live Kinetic Micro-Stage -->
                <div
                  v-if="showMotion"
                  class="tc-studio-section tc-studio-section-motion"
                >
                  <div class="tc-studio-section-head">
                    <span class="tc-studio-label">Motion</span>
                    <span
                      class="tc-studio-motion-badge"
                      :data-motion-state="motionMode"
                    >
                      <span class="tc-studio-motion-bars" aria-hidden="true">
                        <i></i><i></i><i></i>
                      </span>
                      <span>{{
                        STUDIO_MOTION_STOPS[activeMotionIndex]?.timing ??
                        motionMode
                      }}</span>
                    </span>
                  </div>

                  <!-- Live Kinetic Stage in Full Mode -->
                  <div
                    v-if="isFullStudio"
                    class="tc-studio-motion-stage"
                    :data-motion-preview="motionMode"
                    aria-hidden="true"
                  >
                    <div class="tc-studio-motion-lane">
                      <span class="tc-studio-motion-shuttle"></span>
                    </div>
                    <div class="tc-studio-motion-wave">
                      <i></i><i></i><i></i><i></i><i></i>
                    </div>
                  </div>

                  <div
                    ref="sliderTrackRef"
                    class="vd-tc-studio-slider"
                    :style="{ '--tc-motion-idx': String(activeMotionIndex) }"
                    role="radiogroup"
                    aria-label="Motion"
                    @pointerdown="onSliderPointerDown"
                    @keydown="
                      onRadioGroupKeydown(
                        $event,
                        STUDIO_MOTION_STOPS,
                        activeMotionIndex,
                        (m) => setMotionMode(m.key),
                      )
                    "
                  >
                    <span
                      class="tc-studio-slider-rail"
                      aria-hidden="true"
                    ></span>
                    <span
                      class="tc-studio-slider-thumb"
                      aria-hidden="true"
                    ></span>
                    <button
                      v-for="(m, idx) in STUDIO_MOTION_STOPS"
                      :key="m.key"
                      type="button"
                      role="radio"
                      class="tc-studio-slider-stop"
                      :class="{ 'is-active': motionMode === m.key }"
                      :data-motion="m.key"
                      :aria-checked="motionMode === m.key"
                      :tabindex="activeMotionIndex === idx ? 0 : -1"
                      @click="setMotionMode(m.key)"
                    >
                      <span
                        class="tc-studio-slider-pip"
                        aria-hidden="true"
                      ></span>
                      <span class="tc-studio-slider-name">{{ m.name }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <Teleport v-else to="body">
      <div
        class="vd-theme-customizer-overlay"
        :class="{ 'is-active': isOpen }"
        @click="close"
      ></div>

      <aside
        ref="panelRef"
        class="vd-theme-customizer-panel"
        :class="{ 'is-open': isOpen }"
        role="dialog"
        aria-label="Theme customizer"
      >
        <div class="vd-theme-customizer-panel-inner">
          <div class="tc-header">
            <h3 class="tc-title">Customize Theme</h3>
            <button
              type="button"
              class="customizer-mobile-close"
              aria-label="Close"
              @click="close"
            >
              <VdIcon name="close" />
            </button>
          </div>
          <div class="tc-body">
            <div
              v-if="showPalette && paletteList.length > 1"
              class="tc-section"
            >
              <label class="tc-label">Palette</label>
              <div class="tc-palette-group">
                <button
                  v-for="p in paletteList"
                  :key="p.key"
                  type="button"
                  class="tc-palette-btn"
                  :class="{ 'is-active': prefs.palette === p.key }"
                  :data-palette="p.key"
                  :title="p.description"
                  @click="setPalette(p.key as Palette)"
                >
                  {{ p.name }}
                </button>
              </div>
            </div>

            <div class="tc-section">
              <div class="tc-label-row">
                <label class="tc-label">Primary Color</label>
                <div
                  v-if="showPrimaryMode"
                  class="tc-primary-mode-group"
                  role="radiogroup"
                  aria-label="Primary color scope"
                >
                  <button
                    type="button"
                    role="radio"
                    class="tc-primary-mode-btn"
                    :class="{ 'is-active': activePrimaryMode === 'unified' }"
                    data-primary-mode="unified"
                    :aria-checked="activePrimaryMode === 'unified'"
                    @click="setPrimaryModeChoice('unified')"
                  >
                    Unified
                  </button>
                  <button
                    type="button"
                    role="radio"
                    class="tc-primary-mode-btn"
                    :class="{ 'is-active': activePrimaryMode === 'split' }"
                    data-primary-mode="split"
                    :aria-checked="activePrimaryMode === 'split'"
                    @click="setPrimaryModeChoice('split')"
                  >
                    Split
                  </button>
                </div>
              </div>
              <div
                v-if="showPrimaryMode && activePrimaryMode === 'split'"
                class="tc-panel-split-hint"
              >
                <span>
                  <VdIcon name="sun" size="sm" />
                  {{ splitLightDef.name }}
                </span>
                <span>·</span>
                <span>
                  <VdIcon name="moon" size="sm" />
                  {{ splitDarkDef.name }}
                </span>
              </div>
              <div class="tc-color-grid">
                <button
                  v-for="c in PRIMARY_COLORS"
                  :key="c.key"
                  type="button"
                  class="tc-color-swatch"
                  :class="{ 'is-active': activePrimary === c.key }"
                  :data-color="c.key"
                  :style="{ '--vd-swatch-color': c.color }"
                  :title="c.name"
                  :aria-label="c.name"
                  @click="setPrimary(c.key)"
                ></button>
              </div>
            </div>

            <div class="tc-section">
              <label class="tc-label">Neutral Color</label>
              <div class="tc-neutral-grid">
                <button
                  v-for="c in NEUTRAL_COLORS"
                  :key="c.key"
                  type="button"
                  class="tc-neutral-swatch"
                  :class="{ 'is-active': activeNeutral === c.key }"
                  :data-neutral="c.key"
                  :style="{ '--vd-swatch-color': c.color }"
                  :title="c.name"
                  @click="setNeutral(c.key)"
                >
                  <span>{{ c.name }}</span>
                </button>
              </div>
            </div>

            <div class="tc-section">
              <label class="tc-label">Border Radius</label>
              <div class="tc-radius-group">
                <button
                  v-for="r in RADIUS_OPTIONS"
                  :key="r"
                  type="button"
                  class="tc-radius-btn"
                  :class="{ 'is-active': prefs.radius === r }"
                  :data-radius="r"
                  @click="setRadius(r as RadiusOption)"
                >
                  {{ r }}
                </button>
              </div>
            </div>

            <div v-if="showFont && fontList.length > 0" class="tc-section">
              <label class="tc-label">Font Family</label>
              <select
                class="tc-font-select"
                data-customizer-font
                :value="prefs.font"
                @change="onFont"
              >
                <option v-for="f in fontList" :key="f.key" :value="f.key">
                  {{ f.name }}
                </option>
              </select>
            </div>

            <div
              v-if="showIconPack && iconPackList.length > 1"
              class="tc-section"
            >
              <label class="tc-label">Icon Pack</label>
              <div class="tc-icon-pack-group">
                <button
                  v-for="pack in iconPackList"
                  :key="pack.key"
                  type="button"
                  class="tc-icon-pack-btn"
                  :class="{ 'is-active': activeIconPackKey === pack.key }"
                  :data-icon-pack="pack.key"
                  :title="pack.description ?? pack.name"
                  @click="setIconPackChoice(pack.key)"
                >
                  <VdIcon
                    :name="pack.previewIcon ?? 'sparkles'"
                    :pack="pack.key"
                    size="sm"
                  />
                  <span>{{ pack.name }}</span>
                </button>
              </div>
            </div>

            <div v-if="showMotion" class="tc-section">
              <label class="tc-label">Motion</label>
              <div class="tc-motion-group">
                <button
                  v-for="m in MOTION_MODES"
                  :key="m.key"
                  type="button"
                  class="tc-motion-btn"
                  :class="{ 'is-active': motionMode === m.key }"
                  :data-motion="m.key"
                  @click="setMotionMode(m.key)"
                >
                  {{ m.name }}
                </button>
              </div>
            </div>
          </div>
          <div class="tc-footer">
            <button type="button" class="customizer-reset" @click="reset">
              Reset to Defaults
            </button>
          </div>
        </div>
      </aside>
    </Teleport>
  </div>
</template>
