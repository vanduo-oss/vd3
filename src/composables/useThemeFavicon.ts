import { getCurrentInstance, onBeforeUnmount, onMounted } from "vue";

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const RGB_COLOR =
  /^rgba?\(\s*(?:(?:\d{1,3}\s*,\s*){2}\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?|(?:\d{1,3}\s+){2}\d{1,3}(?:\s*\/\s*(?:\d{1,3}%?|0|1|0?\.\d+))?)\s*\)$/;
const SRGB_COLOR =
  /^color\(\s*srgb\s+(?:\d*\.?\d+%?\s+){2}\d*\.?\d+%?(?:\s*\/\s*(?:\d*\.?\d+%?|none))?\s*\)$/;

export interface ThemeFaviconPalette {
  light: string;
  mid: string;
  dark: string;
  ring: string;
  stroke: string;
}

export const DEFAULT_FAVICON_PALETTE: Readonly<ThemeFaviconPalette> = {
  light: "#dbe4ff",
  mid: "#4c6ef5",
  dark: "#364fc7",
  ring: "#91a7ff",
  stroke: "#edf2ff",
};

export interface ThemeFaviconOptions {
  /** Custom SVG markup builder receiving sanitized resolved brand colors. */
  renderSvg?: (palette: ThemeFaviconPalette) => string;
  /** CSS selector for the icon `<link>` element (default: `link[rel="icon"]`). */
  selector?: string;
  /** Restore the initial `href` when stopped/unmounted (default: `false`). */
  restoreOnUnmount?: boolean;
  /** Optional custom Document (for isolated unit testing). */
  document?: Document;
}

/**
 * Validate that a computed CSS color string is a concrete hex/rgb/srgb literal
 * and cannot break out of an SVG attribute. Returns `""` on invalid input.
 */
export function sanitizeFaviconColor(value: unknown): string {
  if (typeof value !== "string") return "";
  const color = value.trim();
  if (
    HEX_COLOR.test(color) ||
    RGB_COLOR.test(color) ||
    SRGB_COLOR.test(color)
  ) {
    return color;
  }
  return "";
}

/** Default 3-lobe Vanduo geometric mark SVG when no custom `renderSvg` is passed. */
export function buildDefaultThemeFaviconSvg(
  palette: ThemeFaviconPalette,
): string {
  const light =
    sanitizeFaviconColor(palette.light) || DEFAULT_FAVICON_PALETTE.light;
  const mid = sanitizeFaviconColor(palette.mid) || DEFAULT_FAVICON_PALETTE.mid;
  const dark =
    sanitizeFaviconColor(palette.dark) || DEFAULT_FAVICON_PALETTE.dark;
  const ring =
    sanitizeFaviconColor(palette.ring) || DEFAULT_FAVICON_PALETTE.ring;
  const stroke =
    sanitizeFaviconColor(palette.stroke) || DEFAULT_FAVICON_PALETTE.stroke;

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 204 204" fill="none">',
    `<circle cx="102" cy="102" r="77.3" stroke="${ring}" stroke-width="4"/>`,
    `<circle cx="102" cy="142.3" r="24.4" fill="${light}" stroke="${stroke}" stroke-width="3"/>`,
    `<circle cx="67.1" cy="81.9" r="24.4" fill="${light}" stroke="${stroke}" stroke-width="3"/>`,
    `<circle cx="136.9" cy="81.9" r="24.4" fill="${light}" stroke="${stroke}" stroke-width="3"/>`,
    `<circle cx="83.5" cy="112.7" r="15" fill="${mid}" stroke="${stroke}" stroke-width="2.5"/>`,
    `<circle cx="102" cy="80.7" r="15" fill="${mid}" stroke="${stroke}" stroke-width="2.5"/>`,
    `<circle cx="120.5" cy="112.7" r="15" fill="${mid}" stroke="${stroke}" stroke-width="2.5"/>`,
    `<circle cx="102" cy="123.3" r="8.6" fill="${dark}" stroke="${stroke}" stroke-width="2"/>`,
    `<circle cx="83.5" cy="91.3" r="8.6" fill="${dark}" stroke="${stroke}" stroke-width="2"/>`,
    `<circle cx="120.5" cy="91.3" r="8.6" fill="${dark}" stroke="${stroke}" stroke-width="2"/>`,
    "</svg>",
  ].join("");
}

export function toSvgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Imperatively install live `<link rel="icon">` synchronization against `<html>`
 * theme attributes (`data-primary`, `data-palette`, `data-theme`). Returns a
 * cleanup function that disconnects listeners.
 */
export function installThemeFavicon(
  options: ThemeFaviconOptions = {},
): () => void {
  const doc =
    options.document ?? (typeof document !== "undefined" ? document : null);
  const win =
    doc?.defaultView ?? (typeof window !== "undefined" ? window : null);
  if (!doc || !win) return () => {};

  const selector = options.selector ?? 'link[rel="icon"]';
  const render = options.renderSvg ?? buildDefaultThemeFaviconSvg;

  const ensureLink = (): HTMLLinkElement | null => {
    const existing = doc.querySelector(selector) as HTMLLinkElement | null;
    if (existing) return existing;
    if (!doc.head) return null;
    const created = doc.createElement("link");
    created.setAttribute("rel", "icon");
    created.setAttribute("type", "image/svg+xml");
    doc.head.appendChild(created);
    return created;
  };

  const initialLink = doc.querySelector(selector);
  const initialHref = initialLink?.getAttribute("href") ?? null;

  const readTokenPalette = (): ThemeFaviconPalette => {
    const probe = doc.createElement("span");
    probe.style.cssText =
      "position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;" +
      "color:var(--vd-brand-lobe-mid, var(--vd-color-primary));" +
      "background-color:var(--vd-brand-lobe-light, var(--vd-primary-2));" +
      "border-top-color:var(--vd-brand-lobe-dark, var(--vd-primary-8));" +
      "border-right-color:var(--vd-brand-ring, var(--vd-primary-3));" +
      "border-bottom-color:var(--vd-brand-stroke, var(--vd-primary-0));";
    const mountTarget = doc.body ?? doc.documentElement;
    mountTarget?.appendChild(probe);
    const cs = win.getComputedStyle(probe);
    const mid = sanitizeFaviconColor(cs.color) || DEFAULT_FAVICON_PALETTE.mid;
    const light =
      sanitizeFaviconColor(cs.backgroundColor) ||
      mid ||
      DEFAULT_FAVICON_PALETTE.light;
    const dark =
      sanitizeFaviconColor(cs.borderTopColor) ||
      mid ||
      DEFAULT_FAVICON_PALETTE.dark;
    const ring = sanitizeFaviconColor(cs.borderRightColor) || light;
    const stroke =
      sanitizeFaviconColor(cs.borderBottomColor) ||
      DEFAULT_FAVICON_PALETTE.stroke;
    probe.remove();
    return { light, mid, dark, ring, stroke };
  };

  const sync = (): void => {
    const link = ensureLink();
    if (!link) return;
    const palette = readTokenPalette();
    const svg = render(palette);
    link.setAttribute("type", "image/svg+xml");
    link.setAttribute("href", toSvgDataUrl(svg));
  };

  sync();

  const ObserverCtor =
    (win as unknown as { MutationObserver?: typeof MutationObserver })
      .MutationObserver ??
    (typeof MutationObserver !== "undefined" ? MutationObserver : undefined);
  let observer: MutationObserver | null = null;
  if (ObserverCtor && doc.documentElement) {
    observer = new ObserverCtor(() => sync());
    observer.observe(doc.documentElement, {
      attributes: true,
      attributeFilter: ["data-primary", "data-palette", "data-theme"],
    });
  }

  let mql: MediaQueryList | null = null;
  const onScheme = (): void => sync();
  if (typeof win.matchMedia === "function") {
    mql = win.matchMedia("(prefers-color-scheme: dark)");
    mql.addEventListener?.("change", onScheme);
  }

  return () => {
    observer?.disconnect();
    observer = null;
    mql?.removeEventListener?.("change", onScheme);
    mql = null;
    if (options.restoreOnUnmount && initialHref !== null) {
      const link = doc.querySelector(selector);
      link?.setAttribute("href", initialHref);
    }
  };
}

/**
 * Vue composable wrapper for `installThemeFavicon`. Automatically attaches on
 * mount and cleans up on unmount when called inside component `setup()`.
 */
export function useThemeFavicon(options: ThemeFaviconOptions = {}): {
  refresh: () => void;
  stop: () => void;
} {
  let cleanup: (() => void) | null = null;

  const start = (): void => {
    cleanup?.();
    cleanup = installThemeFavicon(options);
  };

  const stop = (): void => {
    cleanup?.();
    cleanup = null;
  };

  if (getCurrentInstance()) {
    onMounted(start);
    onBeforeUnmount(stop);
  } else if (options.document || typeof document !== "undefined") {
    start();
  }

  return {
    refresh: start,
    stop,
  };
}
