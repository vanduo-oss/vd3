import { onMounted, onUnmounted, type Ref } from "vue";
import { resolveIcon, type IconRenderResult } from "./useIconPack";
import { installSanitizedHtml } from "../utils/sanitizeHtml";

export interface UseStepperOptions {
  /**
   * vd3 extension: per-item reveal stagger step in milliseconds for
   * `.vd-stepper-animated` containers (mirrors timeline `STAGGER_MS`).
   * Default `140`.
   */
  staggerMs?: number;
  /**
   * vd3 extension: cap applied to the stagger index so late items share the
   * same delay (mirrors timeline `MAX_STAGGER_INDEX`). Default `7`.
   */
  maxStaggerIndex?: number;
}

export interface StepperApi {
  /** Advance the given stepper element to the next step. */
  next(el: Element | null): void;
  /** Return the given stepper element to the previous step. */
  prev(el: Element | null): void;
  /** Set the active step of the given stepper element (zero-based). */
  setStep(el: Element | null, index: number): void;
}

/**
 * Directional `circle -> rail -> circle` choreography delays (milliseconds)
 * for a step change `prev -> next`. Forward jumps fill each rail segment as
 * its departing circle completes; backward jumps retract rails in reverse so
 * the destination circle lights up as the rail arrives back. Large jumps are
 * capped so they stay snappy.
 */
export interface StepperDelays {
  /** Per-item `--vd-stepper-circle-delay` values (ms). */
  circle: number[];
  /** Per-item `--vd-stepper-rail-delay` values (ms); item `k` owns rail `k -> k+1`. */
  rail: number[];
}

/** Milliseconds between two consecutive segments of a multi-step jump. */
export const STEPPER_STEP_SPAN_MS = 160;
/** Rail starts this long after its departing circle begins. */
export const STEPPER_RAIL_OFFSET_MS = 80;
/** Destination circle lights this long after the last segment begins. */
export const STEPPER_DEST_OFFSET_MS = 60;
/** Cap so large jumps stay snappy (< 650ms). */
export const STEPPER_MAX_DELAY_MS = 610;

/**
 * Compute the per-item circle/rail transition delays for a step change from
 * `prev` to `next` (zero-based, `total` items). `prev === next` yields all
 * zeros (used for the silent initial paint).
 */
export function computeStepperDelays(
  prev: number,
  next: number,
  total: number,
): StepperDelays {
  const circle = new Array<number>(Math.max(total, 0)).fill(0);
  const rail = new Array<number>(Math.max(total, 0)).fill(0);
  if (total <= 0 || prev === next) return { circle, rail };
  const cap = (ms: number): number => Math.min(ms, STEPPER_MAX_DELAY_MS);
  if (next > prev) {
    const span = next - prev;
    for (let s = 0; s < span; s++) {
      circle[prev + s] = cap(s * STEPPER_STEP_SPAN_MS);
      rail[prev + s] = cap(s * STEPPER_STEP_SPAN_MS + STEPPER_RAIL_OFFSET_MS);
    }
    circle[next] = cap(span * STEPPER_STEP_SPAN_MS + STEPPER_DEST_OFFSET_MS);
  } else {
    const span = prev - next;
    for (let s = 0; s < span; s++) {
      circle[prev - s] = cap(s * STEPPER_STEP_SPAN_MS);
      rail[prev - 1 - s] = cap(
        s * STEPPER_STEP_SPAN_MS + STEPPER_RAIL_OFFSET_MS,
      );
    }
    circle[next] = cap(span * STEPPER_STEP_SPAN_MS + STEPPER_DEST_OFFSET_MS);
  }
  return { circle, rail };
}

interface Instance {
  setStep(index: number): void;
  next(): void;
  prev(): void;
}

interface StepMeta {
  item: HTMLElement;
  circle: HTMLElement | null;
  /** Label text restored into pending/active circles (number by default). */
  stepNumber: string;
  /** Whether the markup originally marked this step `.is-error`. */
  wasError: boolean;
  /** Custom error icon found inside the circle (preserved while error shows). */
  errorIcon: Element | null;
}

const STAGGER_MS = 140;
const MAX_STAGGER_INDEX = 7;
const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Build the icon element for `name` through the active icon pack — zero
 * third-party icon classes: SVG packs produce a real `<svg class="vd-icon
 * vd-icon-svg">` element; font packs produce an `<i class="vd-icon ...">`.
 */
const buildIconElement = (name: string): Element => {
  const res: IconRenderResult = resolveIcon(name);
  if (res.svg) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("xmlns", SVG_NS);
    svg.setAttribute("viewBox", res.svg.viewBox ?? "0 0 24 24");
    svg.setAttribute("class", "vd-icon vd-icon-svg");
    svg.setAttribute("fill", res.svg.fill ?? "none");
    svg.setAttribute(
      "stroke",
      res.svg.stroke ??
        (res.svg.fill === "currentColor" ? "none" : "currentColor"),
    );
    if (res.svg.strokeWidth !== undefined) {
      svg.setAttribute("stroke-width", String(res.svg.strokeWidth));
    }
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    // Sanitize the pack-supplied primitives inside an <svg> context (so the
    // attribute whitelist keeps `d` & friends), then move the nodes over.
    const holder = document.createElement("div");
    installSanitizedHtml(holder, `<svg>${res.svg.body}</svg>`, {
      allowSvg: true,
    });
    const parsed = holder.querySelector("svg");
    if (parsed) svg.replaceChildren(...Array.from(parsed.childNodes));
    return svg;
  }
  const el = document.createElement(res.tag ?? "i");
  const classes = ["vd-icon"];
  if (res.class) {
    classes.push(...(Array.isArray(res.class) ? res.class : [res.class]));
  }
  el.className = classes.join(" ");
  el.setAttribute("aria-hidden", "true");
  el.textContent = res.text ?? "";
  return el;
};

/** Snapshot a step item's circle: step number, original error state/icon. */
const readStepMeta = (item: HTMLElement, index: number): StepMeta => {
  const circle = item.querySelector<HTMLElement>(".vd-stepper-circle");
  const wasError = item.classList.contains("is-error");
  const clonedError = wasError
    ? circle?.querySelector("svg, i")?.cloneNode(true)
    : null;
  const errorIcon = clonedError instanceof Element ? clonedError : null;
  let stepNumber = circle?.getAttribute("data-step-number") ?? "";
  if (!stepNumber && circle) {
    const text = (circle.textContent ?? "").trim();
    // Only reuse text that is not icon content; icons fall back to i + 1.
    if (text && !circle.querySelector("svg, i")) stepNumber = text;
  }
  if (!stepNumber) stepNumber = String(index + 1);
  return { item, circle, stepNumber, wasError, errorIcon };
};

/**
 * Swap a circle's content for the step's state: check icon when completed,
 * preserved/warning icon while an error step is not completed, step number
 * otherwise. Newly completed checkmarks get the `vd-stepper-pop` animation.
 */
const renderCircle = (
  meta: StepMeta,
  index: number,
  current: number,
  prev: number,
): void => {
  const { circle } = meta;
  if (!circle) return;
  if (index < current) {
    circle.replaceChildren(buildIconElement("check"));
    circle.setAttribute("aria-label", "Completed");
    if (index >= prev) {
      // Newly completed: pop the checkmark in (no-op under reduced motion).
      circle.classList.remove("vd-stepper-pop");
      void circle.offsetWidth; // restart the animation if it was mid-flight
      circle.classList.add("vd-stepper-pop");
    }
  } else if (meta.wasError) {
    circle.replaceChildren(
      meta.errorIcon
        ? meta.errorIcon.cloneNode(true)
        : buildIconElement("warning"),
    );
    circle.setAttribute("aria-label", "Error");
    circle.classList.remove("vd-stepper-pop");
  } else {
    circle.textContent = meta.stepNumber;
    circle.removeAttribute("aria-label");
    circle.classList.remove("vd-stepper-pop");
  }
};

/**
 * Ports framework/js/components/stepper.js — scans `root` for `.vd-stepper`
 * containers and manages step state. The active index is derived from the
 * initial `.is-active` item; `setStep` marks earlier items `.is-completed`,
 * the target `.is-active`, swaps circle content (check icon <-> step number,
 * preserved error icon), applies the directional `--vd-stepper-circle-delay` /
 * `--vd-stepper-rail-delay` choreography, and dispatches `stepper:change`
 * with `{ current, previous, total }`. `.vd-stepper-clickable` steppers
 * navigate on item click. Containers that also carry `.vd-stepper-animated`
 * get the same staggered IntersectionObserver reveal as timeline (per-item
 * `--vd-stepper-reveal-delay`, `.is-revealed` on intersect). The returned
 * imperative API lets the page wire the docs `data-stepper-demo-control`
 * Prev/Next buttons.
 */
export function useStepper(
  root: Ref<HTMLElement | null>,
  options?: UseStepperOptions,
): StepperApi {
  const staggerMs = options?.staggerMs ?? STAGGER_MS;
  const maxStaggerIndex = options?.maxStaggerIndex ?? MAX_STAGGER_INDEX;

  const instances = new Map<Element, Instance>();
  const cleanups: Array<() => void> = [];

  const initAnimatedReveal = (items: HTMLElement[]): void => {
    items.forEach((item, i) => {
      const idx = Math.min(i, maxStaggerIndex);
      item.style.setProperty(
        "--vd-stepper-reveal-delay",
        idx * staggerMs + "ms",
      );
    });

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      items.forEach((item) => {
        item.classList.add("is-revealed");
      });
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      items.forEach((item) => {
        item.classList.add("is-revealed");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -10% 0px",
        threshold: 0.15,
      },
    );

    items.forEach((item) => {
      observer.observe(item);
    });

    cleanups.push(() => observer.disconnect());
  };

  onMounted(() => {
    const host = root.value;
    if (!host) return;

    host.querySelectorAll<HTMLElement>(".vd-stepper").forEach((el) => {
      const items = Array.from(
        el.querySelectorAll<HTMLElement>(".vd-stepper-item"),
      );
      const metas = items.map((item, i) => readStepMeta(item, i));
      const isClickable = el.classList.contains("vd-stepper-clickable");
      let currentIndex = items.findIndex((i) =>
        i.classList.contains("is-active"),
      );
      if (currentIndex === -1) currentIndex = 0;

      const applyDelays = (prev: number, next: number): void => {
        const delays =
          prev === next
            ? {
                circle: new Array<number>(items.length).fill(0),
                rail: new Array<number>(items.length).fill(0),
              }
            : computeStepperDelays(prev, next, items.length);
        items.forEach((item, i) => {
          item.style.setProperty(
            "--vd-stepper-circle-delay",
            (delays.circle[i] ?? 0) + "ms",
          );
          item.style.setProperty(
            "--vd-stepper-rail-delay",
            (delays.rail[i] ?? 0) + "ms",
          );
        });
      };

      // `dispatch` is false only for the initial paint below: applying the
      // derived starting step is not a user-visible "change", so emitting
      // `stepper:change` on mount (where current === previous) is spurious.
      const setStep = (index: number, dispatch = true): void => {
        if (index < 0 || index >= items.length) return;
        const prev = currentIndex;
        currentIndex = index;
        // Initial paint and no-op moves keep every delay at 0ms so the state
        // renders cleanly without artificial lag.
        applyDelays(prev, index);
        items.forEach((item, i) => {
          item.classList.remove("is-active", "is-completed");
          item.removeAttribute("aria-current");
          if (i < index) item.classList.add("is-completed");
          else if (i === index) {
            item.classList.add("is-active");
            item.setAttribute("aria-current", "step");
          }
          // An error step keeps its error state until it is completed.
          item.classList.toggle("is-error", metas[i]!.wasError && i >= index);
          renderCircle(metas[i]!, i, index, prev);
        });
        if (!dispatch) return;
        el.dispatchEvent(
          new CustomEvent("stepper:change", {
            detail: { current: index, previous: prev, total: items.length },
            bubbles: true,
          }),
        );
      };

      // Clear the pop animation once it finishes so it can re-trigger.
      metas.forEach((meta) => {
        if (!meta.circle) return;
        const onEnd = (): void =>
          meta.circle?.classList.remove("vd-stepper-pop");
        meta.circle.addEventListener("animationend", onEnd);
        cleanups.push(() =>
          meta.circle?.removeEventListener("animationend", onEnd),
        );
      });

      if (isClickable) {
        items.forEach((item, i) => {
          const handler = (): void => setStep(i);
          item.addEventListener("click", handler);
          const keyHandler = (e: KeyboardEvent): void => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setStep(i);
            }
          };
          item.addEventListener("keydown", keyHandler);
          cleanups.push(() => item.removeEventListener("click", handler));
          cleanups.push(() => item.removeEventListener("keydown", keyHandler));
        });
      }

      if (el.classList.contains("vd-stepper-animated")) {
        initAnimatedReveal(items);
      }

      // Initial paint: apply the derived step silently (no stepper:change),
      // with zero choreography delays.
      setStep(currentIndex, false);

      instances.set(el, {
        setStep,
        next: () => setStep(currentIndex + 1),
        prev: () => setStep(currentIndex - 1),
      });
    });
  });

  onUnmounted(() => {
    cleanups.forEach((fn) => fn());
    cleanups.length = 0;
    instances.clear();
  });

  return {
    next: (el) => {
      if (el) instances.get(el)?.next();
    },
    prev: (el) => {
      if (el) instances.get(el)?.prev();
    },
    setStep: (el, index) => {
      if (el) instances.get(el)?.setStep(index);
    },
  };
}
