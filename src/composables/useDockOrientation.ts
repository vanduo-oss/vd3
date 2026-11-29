import { computed, onMounted, onUnmounted, ref, type Ref } from "vue";
import { getStoragePrefix } from "./useTheme";

export type DockOrientation = "horizontal" | "vertical";
export type DockVisualPhase = "horizontal" | "square" | "vertical";

export const DOCK_PLACEMENTS = ["bottom", "top", "left", "right"] as const;
export type DockPlacement = (typeof DOCK_PLACEMENTS)[number];

export const DOCK_PLACEMENT_PAIR: Record<DockPlacement, DockPlacement> = {
  bottom: "left",
  left: "bottom",
  top: "right",
  right: "top",
};

export type DockCorner =
  "bottom-left" | "top-left" | "top-right" | "bottom-right";

export function dockMorphCornerOf(
  from: DockPlacement,
  to: DockPlacement,
): DockCorner {
  if (
    (from === "bottom" && to === "left") ||
    (from === "left" && to === "bottom")
  ) {
    return "bottom-left";
  }
  if ((from === "left" && to === "top") || (from === "top" && to === "left")) {
    return "top-left";
  }
  if (
    (from === "top" && to === "right") ||
    (from === "right" && to === "top")
  ) {
    return "top-right";
  }
  if (
    (from === "right" && to === "bottom") ||
    (from === "bottom" && to === "right")
  ) {
    return "bottom-right";
  }
  if (from === "top" || to === "top") return "top-left";
  if (from === "right" || to === "right") return "top-right";
  return "bottom-left";
}

export const DOCK_MORPH_MS = { shrink: 377, grow: 610 } as const;
export const DOCK_NARROW_QUERY = "(max-width: 520px)";
export const DOCK_ORIENT_SUFFIX = "dock-orient";

export const DOCK_TINTS = [
  "crimson",
  "red",
  "vermilion",
  "orange",
  "gold",
  "yellow",
  "green",
  "forest",
  "teal",
  "blue",
  "cobalt",
  "violet",
  "deep-purple",
  "pink",
] as const;
export type DockTint = (typeof DOCK_TINTS)[number];

/**
 * How `tint` is applied. `surface` paints the dock background from the hue;
 * `accent` keeps the pill ink and leaves the hue to items / the brand slot.
 */
export const DOCK_TINT_MODES = ["surface", "accent"] as const;
export type DockTintMode = (typeof DOCK_TINT_MODES)[number];

export const DOCK_GLASS_STEPS = [1, 2, 3, 5, 8, 13, 21, 34] as const;
export type DockGlass = (typeof DOCK_GLASS_STEPS)[number];

export const DOCK_RADIUS_OPTIONS = [
  "0.5",
  "0.75",
  "1",
  "1.25",
  "1.5",
  "2",
  "9999",
] as const;
export type DockRadius = (typeof DOCK_RADIUS_OPTIONS)[number];

export type DockItemLayout = "stack" | "inline" | "auto";

export interface UseDockOrientationOptions {
  narrowQuery?: string;
  persist?: boolean;
  storageKey?: string;
  initial?: DockOrientation;
  initialPlacement?: DockPlacement;
}

export function dockOrientationOf(placement: DockPlacement): DockOrientation {
  return placement === "left" || placement === "right"
    ? "vertical"
    : "horizontal";
}

export function dockHorizontalOf(placement: DockPlacement): DockPlacement {
  return placement === "top" || placement === "right" ? "top" : "bottom";
}

export function dockPlacementOf(
  orientation: DockOrientation,
  from: DockPlacement,
): DockPlacement {
  const endPair = from === "top" || from === "right";
  if (orientation === "horizontal") return endPair ? "top" : "bottom";
  return endPair ? "right" : "left";
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  const mode =
    typeof document !== "undefined"
      ? document.documentElement.getAttribute("data-motion")
      : null;
  if (mode === "off" || mode === "reduce") return true;
  if (mode === "full") return false;
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function resolveStorageKey(options: UseDockOrientationOptions): string | null {
  if (!options.persist) return null;
  if (options.storageKey) return options.storageKey;
  return `${getStoragePrefix()}${DOCK_ORIENT_SUFFIX}`;
}

function parseStoredPlacement(value: string | null): DockPlacement | null {
  if (value === "horizontal") return "bottom";
  if (value === "vertical") return "left";
  if (
    value === "bottom" ||
    value === "top" ||
    value === "left" ||
    value === "right"
  ) {
    return value;
  }
  return null;
}

function readStored(key: string | null): DockPlacement | null {
  if (!key || typeof localStorage === "undefined") return null;
  try {
    return parseStoredPlacement(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeStored(key: string | null, edge: DockPlacement): void {
  if (!key || typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(key, edge);
  } catch {
    /* private mode */
  }
}

function resolveInitialPlacement(
  options: UseDockOrientationOptions,
): DockPlacement {
  if (options.initialPlacement) return options.initialPlacement;
  if (options.initial === "vertical") return "left";
  return "bottom";
}

export function useDockOrientation(options: UseDockOrientationOptions = {}) {
  const narrowQuery = options.narrowQuery ?? DOCK_NARROW_QUERY;
  const storageKey = resolveStorageKey(options);
  const initialPlacement = resolveInitialPlacement(options);
  const initialOrientation = dockOrientationOf(initialPlacement);

  const placement = ref<DockPlacement>(initialPlacement);
  const orientation = ref<DockOrientation>(initialOrientation);
  const visualPhase = ref<DockVisualPhase>(initialOrientation);
  const isMorphing = ref(false);
  const isNarrow = ref(false);

  let morphTimer: ReturnType<typeof setTimeout> | null = null;
  let narrowMql: MediaQueryList | null = null;
  let targetPlacement: DockPlacement | null = null;
  const morphCorner = ref<DockCorner | null>(null);

  const clearMorphTimer = (): void => {
    if (morphTimer != null) {
      clearTimeout(morphTimer);
      morphTimer = null;
    }
  };

  let chosenPlacement = initialPlacement;

  const applyVisual = (target: DockPlacement): void => {
    placement.value = target;
    orientation.value = dockOrientationOf(target);
    visualPhase.value = orientation.value;
  };

  const applyRest = (target: DockPlacement): void => {
    applyVisual(target);
    chosenPlacement = target;
    writeStored(storageKey, target);
  };

  const snapToPlacement = (target: DockPlacement): void => {
    clearMorphTimer();
    isMorphing.value = false;
    targetPlacement = null;
    morphCorner.value = null;
    applyRest(target);
  };

  const snapTo = (target: DockOrientation): void => {
    snapToPlacement(dockPlacementOf(target, placement.value));
  };

  const playToPlacement = (
    target: DockPlacement,
    options?: { interrupt?: boolean },
  ): void => {
    if (typeof window === "undefined") return;
    if (isNarrow.value) {
      applyVisual(dockHorizontalOf(chosenPlacement));
      return;
    }
    if (
      placement.value === target &&
      visualPhase.value === dockOrientationOf(target)
    ) {
      writeStored(storageKey, target);
      return;
    }
    if (isMorphing.value) {
      if (targetPlacement === target) return;
      if (options?.interrupt) snapToPlacement(target);
      return;
    }
    if (prefersReducedMotion()) {
      snapToPlacement(target);
      return;
    }

    isMorphing.value = true;
    targetPlacement = target;
    morphCorner.value = dockMorphCornerOf(placement.value, target);
    visualPhase.value = "square";
    clearMorphTimer();
    morphTimer = setTimeout(() => {
      applyRest(target);
      morphTimer = setTimeout(() => {
        isMorphing.value = false;
        targetPlacement = null;
        morphCorner.value = null;
        morphTimer = null;
      }, DOCK_MORPH_MS.grow);
    }, DOCK_MORPH_MS.shrink);
  };

  const playTo = (target: DockOrientation): void => {
    playToPlacement(dockPlacementOf(target, placement.value));
  };

  const toggle = (): void => {
    if (isNarrow.value) return;
    if (isMorphing.value) return;
    playToPlacement(DOCK_PLACEMENT_PAIR[placement.value]);
  };

  const restore = (): void => {
    isNarrow.value = window.matchMedia(narrowQuery).matches;
    const stored = readStored(storageKey);
    const value = stored ?? initialPlacement;
    chosenPlacement = value;
    if (isNarrow.value) {
      applyVisual(dockHorizontalOf(value));
      return;
    }
    applyVisual(value);
  };

  const onNarrowChange = (event: MediaQueryListEvent): void => {
    isNarrow.value = event.matches;
    if (event.matches) {
      clearMorphTimer();
      isMorphing.value = false;
      targetPlacement = null;
      morphCorner.value = null;
      applyVisual(dockHorizontalOf(chosenPlacement));
      return;
    }
    const restored = readStored(storageKey) ?? chosenPlacement;
    chosenPlacement = restored;
    applyVisual(restored);
  };

  onMounted(() => {
    restore();
    narrowMql = window.matchMedia(narrowQuery);
    isNarrow.value = narrowMql.matches;
    narrowMql.addEventListener("change", onNarrowChange);
  });

  onUnmounted(() => {
    clearMorphTimer();
    narrowMql?.removeEventListener("change", onNarrowChange);
    narrowMql = null;
  });

  const dockClasses = computed(() => ({
    "is-horizontal": visualPhase.value === "horizontal",
    "is-square": visualPhase.value === "square",
    "is-vertical": visualPhase.value === "vertical",
    "is-morphing": isMorphing.value,
    ...(morphCorner.value
      ? { [`vd-dock-corner-${morphCorner.value}`]: true }
      : {}),
    [`vd-dock-edge-${placement.value}`]: true,
  }));

  const orientClass = computed(() =>
    orientation.value === "vertical"
      ? "vd-dock-orient-vertical"
      : "vd-dock-orient-horizontal",
  );

  const brandLabel = computed(() =>
    orientation.value === "horizontal"
      ? "Use vertical dock"
      : "Use horizontal dock",
  );

  const brandPressed = computed(() => orientation.value === "vertical");
  const canToggle = computed(() => !isNarrow.value);

  return {
    placement: placement as Ref<DockPlacement>,
    orientation: orientation as Ref<DockOrientation>,
    visualPhase: visualPhase as Ref<DockVisualPhase>,
    morphCorner: morphCorner as Ref<DockCorner | null>,
    isMorphing: isMorphing as Ref<boolean>,
    isNarrow: isNarrow as Ref<boolean>,
    dockClasses,
    orientClass,
    brandLabel,
    brandPressed,
    canToggle,
    toggle,
    playTo,
    playToPlacement,
    snapTo,
    snapToPlacement,
  };
}
