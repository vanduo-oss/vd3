import { onMounted, onUnmounted, type Ref } from "vue";
import {
  lockBodySidenavClass,
  unlockBodySidenavClass,
} from "../utils/scrollLock";

/**
 * Reproduces the open/close behavior of
 * `framework/js/components/sidenav.js` for `.vd-sidenav` and `.vd-offcanvas`
 * drawers: `[data-sidenav-toggle="#id"]` triggers, a body-level overlay,
 * close button, overlay-click (unless `data-backdrop="static"`), Escape
 * (unless `data-keyboard="false"`), body scroll-lock, `data-vd-position`
 * direction class, and `sidenav:open` / `sidenav:close` events. Each trigger
 * gets `aria-controls` plus an `aria-expanded` that tracks every open/close path.
 *
 * The Vanilla portal-to-body + push/fixed/resize handling is omitted: the demo
 * drawers are `position: fixed`, so they overlay the viewport without moving in
 * the DOM, which keeps this from fighting Vue's ownership of the elements.
 */
export function useSidenav(root: Ref<HTMLElement | null>): void {
  const cleanups: Array<() => void> = [];
  const overlays: HTMLElement[] = [];
  const triggersFor = new Map<HTMLElement, HTMLElement[]>();
  const openDrawers = new Set<HTMLElement>();

  const syncTriggers = (el: HTMLElement, expanded: boolean): void => {
    triggersFor
      .get(el)
      ?.forEach((btn) => btn.setAttribute("aria-expanded", String(expanded)));
  };

  const open = (el: HTMLElement, overlay: HTMLElement): void => {
    if (
      !el.classList.contains("vd-sidenav-fixed") &&
      !el.classList.contains("vd-offcanvas-fixed")
    ) {
      overlay.classList.add("is-visible");
    }
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    syncTriggers(el, true);
    if (!openDrawers.has(el)) {
      openDrawers.add(el);
      lockBodySidenavClass();
    }
    el.dispatchEvent(new CustomEvent("sidenav:open", { bubbles: true }));
  };

  const close = (el: HTMLElement, overlay: HTMLElement): void => {
    overlay.classList.remove("is-visible");
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    syncTriggers(el, false);
    if (openDrawers.delete(el)) {
      unlockBodySidenavClass();
    }
    el.dispatchEvent(new CustomEvent("sidenav:close", { bubbles: true }));
  };

  const toggle = (el: HTMLElement, overlay: HTMLElement): void => {
    if (el.classList.contains("is-open")) close(el, overlay);
    else open(el, overlay);
  };

  onMounted(() => {
    const scope = root.value;
    if (!scope) return;

    const overlayFor = new Map<HTMLElement, HTMLElement>();

    scope
      .querySelectorAll<HTMLElement>(".vd-sidenav, .vd-offcanvas")
      .forEach((el) => {
        const position = el.getAttribute("data-vd-position");
        if (position) {
          const prefix = el.classList.contains("vd-offcanvas")
            ? "vd-offcanvas"
            : "vd-sidenav";
          el.classList.add(`${prefix}-${position}`);
        }

        const overlay = document.createElement("div");
        overlay.className = "vd-sidenav-overlay";
        document.body.appendChild(overlay);
        overlays.push(overlay);
        overlayFor.set(el, overlay);

        if (!el.hasAttribute("role")) {
          el.setAttribute(
            "role",
            el.classList.contains("vd-offcanvas") ? "dialog" : "navigation",
          );
        }
        el.setAttribute("aria-hidden", "true");

        const closeBtn = el.querySelector<HTMLElement>(
          ".vd-sidenav-close, .vd-offcanvas-close",
        );
        if (closeBtn) {
          const h = (): void => close(el, overlay);
          closeBtn.addEventListener("click", h);
          cleanups.push(() => closeBtn.removeEventListener("click", h));
        }

        const onOverlay = (): void => {
          if (el.dataset.backdrop !== "static") close(el, overlay);
        };
        overlay.addEventListener("click", onOverlay);
        cleanups.push(() => overlay.removeEventListener("click", onOverlay));

        const onEsc = (e: KeyboardEvent): void => {
          if (
            e.key === "Escape" &&
            el.classList.contains("is-open") &&
            el.dataset.keyboard !== "false"
          ) {
            close(el, overlay);
          }
        };
        document.addEventListener("keydown", onEsc);
        cleanups.push(() => document.removeEventListener("keydown", onEsc));
      });

    scope
      .querySelectorAll<HTMLElement>("[data-sidenav-toggle]")
      .forEach((btn) => {
        const resolveTarget = (sel: string | undefined): HTMLElement | null => {
          if (!sel) return null;
          try {
            return document.querySelector<HTMLElement>(sel);
          } catch {
            return null;
          }
        };

        const target = resolveTarget(btn.dataset.sidenavToggle);
        if (target && overlayFor.has(target)) {
          if (target.id) btn.setAttribute("aria-controls", target.id);
          btn.setAttribute(
            "aria-expanded",
            String(target.classList.contains("is-open")),
          );
          triggersFor.set(target, [...(triggersFor.get(target) ?? []), btn]);
        }

        const onClick = (e: Event): void => {
          e.preventDefault();
          const el = resolveTarget(btn.dataset.sidenavToggle);
          const overlay = el ? overlayFor.get(el) : undefined;
          if (el && overlay) toggle(el, overlay);
        };
        btn.addEventListener("click", onClick);
        cleanups.push(() => btn.removeEventListener("click", onClick));
      });
  });

  onUnmounted(() => {
    cleanups.forEach((fn) => fn());
    cleanups.length = 0;
    overlays.forEach((o) => o.remove());
    overlays.length = 0;
    triggersFor.clear();
    for (const _drawer of openDrawers) {
      unlockBodySidenavClass();
    }
    openDrawers.clear();
  });
}
