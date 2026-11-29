import { onMounted, onUnmounted, type Ref } from "vue";

const PHI = 1.6180339887;
const PHI_INV = 1 / PHI;

export interface UseSurfaceOptions {
  /** Maximum focal drift amplitude in percentage points (default: 5.5) */
  amplitude?: number;
  /** Base angular velocity in radians per second (default: 0.45) */
  speed?: number;
}

/**
 * Progressive golden-ratio motion for `.vd-surface` elements.
 * Observes `[data-surface-drift]` and `[data-surface-parallax]` under `root`,
 * writing `--vd-surface-focal-*` along a 1 : φ Lissajous curve while the
 * element is visible. Disabled when `prefers-reduced-motion: reduce` matches.
 * Pointer parallax offsets by `nx * 8` percentage points (`nx` is −0.5…0.5).
 */
export function useSurface(
  root: Ref<HTMLElement | null>,
  options: UseSurfaceOptions = {},
): void {
  const amplitude = options.amplitude ?? 5.5;
  const speed = options.speed ?? 0.45;

  let rafId = 0;
  let observer: IntersectionObserver | null = null;
  const visibleNodes = new Set<HTMLElement>();
  const pointerOffsets = new WeakMap<HTMLElement, { dx: number; dy: number }>();
  const cleanups: Array<() => void> = [];

  const resetFocal = (el: HTMLElement): void => {
    el.style.setProperty("--vd-surface-focal-x", "61.8%");
    el.style.setProperty("--vd-surface-focal-y", "38.2%");
    el.style.setProperty("--vd-surface-focal-x-alt", "38.2%");
    el.style.setProperty("--vd-surface-focal-y-alt", "61.8%");
  };

  onMounted(() => {
    if (typeof window === "undefined") return;
    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    );
    if (reducedMotion?.matches) return;
    if (typeof IntersectionObserver === "undefined") return;
    if (typeof requestAnimationFrame !== "function") return;

    const container = root.value ?? document.documentElement;
    const targets = Array.from(
      container.querySelectorAll<HTMLElement>(
        "[data-surface-drift], [data-surface-parallax]",
      ),
    );
    if (!targets.length) return;

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) visibleNodes.add(el);
          else visibleNodes.delete(el);
        }
      },
      { threshold: 0.05 },
    );

    for (const el of targets) {
      observer.observe(el);
      if (!el.hasAttribute("data-surface-parallax")) continue;
      const onMove = (event: PointerEvent): void => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        pointerOffsets.set(el, { dx: nx * 8, dy: ny * 8 });
      };
      const onLeave = (): void => {
        pointerOffsets.set(el, { dx: 0, dy: 0 });
      };
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      });
    }

    const start = performance.now();
    const tick = (now: number): void => {
      if (reducedMotion?.matches) {
        visibleNodes.forEach(resetFocal);
        rafId = 0;
        return;
      }
      const t = ((now - start) / 1000) * speed;
      for (const el of visibleNodes) {
        const hasDrift = el.hasAttribute("data-surface-drift");
        const driftX = hasDrift ? Math.sin(t) * amplitude : 0;
        const driftY = hasDrift ? Math.cos(t * PHI_INV) * amplitude : 0;
        const ptr = pointerOffsets.get(el) ?? { dx: 0, dy: 0 };
        const fx = 61.8 + driftX + ptr.dx;
        const fy = 38.2 + driftY + ptr.dy;
        el.style.setProperty("--vd-surface-focal-x", `${fx.toFixed(2)}%`);
        el.style.setProperty("--vd-surface-focal-y", `${fy.toFixed(2)}%`);
        el.style.setProperty(
          "--vd-surface-focal-x-alt",
          `${(100 - fx).toFixed(2)}%`,
        );
        el.style.setProperty(
          "--vd-surface-focal-y-alt",
          `${(100 - fy).toFixed(2)}%`,
        );
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  });

  onUnmounted(() => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    observer?.disconnect();
    observer = null;
    visibleNodes.clear();
    for (const cleanup of cleanups) cleanup();
    cleanups.length = 0;
  });
}
