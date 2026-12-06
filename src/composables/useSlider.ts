import { onMounted, onUnmounted, type Ref } from "vue";

/**
 * Slider progress wiring for plain-CSS `input[type="range"].vd-slider`
 * elements. The active-track fill is painted by a gradient that stops at
 * `--vd-slider-progress`; this composable keeps that custom property in
 * sync with the input's value, both initially and while the user drags.
 */

const RANGE_SELECTOR = "input[type='range'].vd-slider";

function parseBound(raw: string, fallback: number): number {
  if (raw === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Compute the input's progress within [min, max] as a clamped 0-100
 * percentage string.
 */
function progressPercentage(el: HTMLInputElement): string {
  const min = parseBound(el.min, 0);
  const max = parseBound(el.max, 100);
  const raw = el.value;
  const value = raw === "" ? (min + max) / 2 : Number(raw);
  const span = max - min;
  let progress = span > 0 ? ((value - min) / span) * 100 : 0;
  if (!Number.isFinite(progress)) progress = 0;
  const clamped = Math.min(100, Math.max(0, progress));
  return clamped + "%";
}

/**
 * Sync `--vd-slider-progress` on a single range input from its current
 * value. Safe to call repeatedly (idempotent for a given value).
 */
export function syncSliderElement(el: HTMLInputElement): void {
  el.style.setProperty("--vd-slider-progress", progressPercentage(el));
}

/**
 * Scan `root` for `input[type="range"].vd-slider` elements and keep each
 * one's `--vd-slider-progress` in sync: once on wiring, then on every
 * `input` / `change` event. `refresh()` re-scans (newly mounted or
 * re-parented sliders get wired; already-wired ones are just re-synced,
 * never double-listened). All listeners are removed on unmount.
 */
export function useSlider(root: Ref<HTMLElement | null>): {
  refresh: () => void;
} {
  const wired = new WeakSet<HTMLInputElement>();
  const cleanups: Array<() => void> = [];

  const refresh = (): void => {
    if (typeof document === "undefined") return;
    const host = root.value;
    if (!host) return;

    host.querySelectorAll<HTMLInputElement>(RANGE_SELECTOR).forEach((el) => {
      if (wired.has(el)) {
        syncSliderElement(el);
        return;
      }
      wired.add(el);
      const sync = (): void => syncSliderElement(el);
      sync();
      el.addEventListener("input", sync);
      el.addEventListener("change", sync);
      cleanups.push(() => {
        el.removeEventListener("input", sync);
        el.removeEventListener("change", sync);
      });
    });
  };

  onMounted(refresh);

  onUnmounted(() => {
    cleanups.forEach((fn) => fn());
    cleanups.length = 0;
  });

  return { refresh };
}
