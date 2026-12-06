import { onMounted, onUnmounted, type Ref } from "vue";

/**
 * Scans `root` for `.vd-flex-deck` containers (including `root` itself when it
 * matches; containers with `data-vd-flex-deck="manual"` are skipped) and wires
 * click + keyboard (Enter, Space, ArrowLeft/Right, ArrowUp/Down when stacked
 * vertically, Home, End) activation with `role="button"` and `aria-pressed`.
 */
export function useFlexDeck(root: Ref<HTMLElement | null>): void {
  const cleanups: Array<() => void> = [];

  const initContainer = (container: HTMLElement): void => {
    const getItems = (): HTMLElement[] =>
      Array.from(container.querySelectorAll<HTMLElement>(".vd-flex-deck-item"));

    const setActive = (item: HTMLElement | undefined): void => {
      const items = getItems();
      if (!item || !items.includes(item)) return;
      items.forEach((el) => {
        el.classList.toggle("is-active", el === item);
      });
      item.focus({ preventScroll: true });
    };

    const onClick = (e: MouseEvent): void => {
      const target = e.target;
      const item =
        target instanceof Element
          ? target.closest<HTMLElement>(".vd-flex-deck-item")
          : null;
      if (!item || !container.contains(item)) return;
      setActive(item);
    };

    const onKeydown = (e: KeyboardEvent): void => {
      if (e.key === "Enter" || e.key === " ") {
        const target = e.target;
        if (
          !(target instanceof HTMLElement) ||
          !target.matches(".vd-flex-deck-item") ||
          !container.contains(target)
        ) {
          return;
        }
        e.preventDefault();
        setActive(target);
        return;
      }

      if (
        e.key !== "ArrowLeft" &&
        e.key !== "ArrowRight" &&
        e.key !== "ArrowUp" &&
        e.key !== "ArrowDown" &&
        e.key !== "Home" &&
        e.key !== "End"
      ) {
        return;
      }

      const items = getItems().filter(
        (el) => el.offsetParent !== null || el.getClientRects().length > 0,
      );
      if (!items.length) return;

      const activeEl = document.activeElement;
      let idx = activeEl instanceof HTMLElement ? items.indexOf(activeEl) : -1;
      if (idx < 0) {
        idx = items.findIndex((el) => el.classList.contains("is-active"));
      }
      if (idx < 0) idx = 0;

      const isVertical =
        window.getComputedStyle(container).flexDirection === "column";
      if (!isVertical && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        return;
      }

      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        setActive(items[Math.max(0, idx - 1)]);
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        setActive(items[Math.min(items.length - 1, idx + 1)]);
      } else if (e.key === "Home") {
        e.preventDefault();
        setActive(items[0]);
      } else if (e.key === "End") {
        e.preventDefault();
        setActive(items[items.length - 1]);
      }
    };

    container.addEventListener("click", onClick);
    container.addEventListener("keydown", onKeydown);
    cleanups.push(() => {
      container.removeEventListener("click", onClick);
      container.removeEventListener("keydown", onKeydown);
    });

    getItems().forEach((item) => {
      if (!item.hasAttribute("tabindex")) {
        item.setAttribute("tabindex", "0");
      }
      item.setAttribute("role", "button");
      if (!item.hasAttribute("aria-pressed")) {
        item.setAttribute(
          "aria-pressed",
          item.classList.contains("is-active") ? "true" : "false",
        );
      }
    });

    const syncAria = (): void => {
      getItems().forEach((item) => {
        item.setAttribute(
          "aria-pressed",
          item.classList.contains("is-active") ? "true" : "false",
        );
      });
    };

    const observer = new MutationObserver(syncAria);
    observer.observe(container, {
      attributes: true,
      subtree: true,
      attributeFilter: ["class"],
    });
    cleanups.push(() => observer.disconnect());
    syncAria();
  };

  onMounted(() => {
    if (typeof window === "undefined") return;
    const host = root.value;
    if (!host) return;

    const containers: HTMLElement[] = [];
    if (host.matches(".vd-flex-deck")) containers.push(host);
    host
      .querySelectorAll<HTMLElement>(".vd-flex-deck")
      .forEach((el) => containers.push(el));

    containers.forEach((el) => {
      if (el.getAttribute("data-vd-flex-deck") === "manual") return;
      initContainer(el);
    });
  });

  onUnmounted(() => {
    cleanups.forEach((fn) => fn());
    cleanups.length = 0;
  });
}
