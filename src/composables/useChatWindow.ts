import {
  CHAT_WINDOW_KEY_STEP,
  CHAT_WINDOW_KEY_STEP_LARGE,
  clampChatWindowPoint,
  resizeChatWindowBox,
  type ChatWindowBox,
  type ChatWindowPoint,
  type ChatWindowResizeDir,
  type ChatWindowSize,
} from "../chat/window";

export interface UseChatWindowOptions {
  /** Current window geometry (read at gesture start). */
  getBox: () => ChatWindowBox;
  onPos?: (pos: ChatWindowPoint) => void;
  onSize?: (size: ChatWindowSize) => void;
  /** Viewport getter; defaults to window dimensions (client-only use). */
  viewport?: () => { width: number; height: number };
}

export interface UseChatWindowReturn {
  /** Begin a header drag. Call from a pointerdown handler. */
  startDrag: (event: PointerEvent | MouseEvent) => void;
  /** Begin an edge resize. Call from a pointerdown handler on an edge. */
  startResize: (
    dir: ChatWindowResizeDir,
    event: PointerEvent | MouseEvent,
  ) => void;
  /** Keyboard resize for the focusable handle (arrows; Shift = large step). */
  handleKeydown: (event: KeyboardEvent) => void;
}

interface PointerLike {
  clientX: number;
  clientY: number;
  button?: number;
  preventDefault?: () => void;
  stopPropagation?: () => void;
}

/**
 * Pointer/keyboard driver for a draggable, resizable floating chat window.
 * All geometry goes through the pure helpers in `src/chat/window.ts`, clamped
 * to the viewport. Listeners attach to `window` only for the gesture duration,
 * so the composable is SSR-safe (call handlers from event handlers only).
 */
export function useChatWindow(
  options: UseChatWindowOptions,
): UseChatWindowReturn {
  const viewport = (): { width: number; height: number } =>
    options.viewport?.() ??
    (typeof window !== "undefined"
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1280, height: 800 });

  const beginGesture = (
    event: PointerLike,
    onMove: (ev: PointerLike) => void,
  ): void => {
    if (event.button != null && event.button !== 0) return;
    event.preventDefault?.();
    if (typeof window === "undefined") return;
    const move = (ev: PointerEvent | MouseEvent) => onMove(ev);
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  const startDrag = (event: PointerEvent | MouseEvent): void => {
    if (typeof window === "undefined") return;
    const origin = options.getBox();
    const startX = event.clientX;
    const startY = event.clientY;
    beginGesture(event, (ev) => {
      const vw = viewport();
      options.onPos?.(
        clampChatWindowPoint(
          origin.x + ev.clientX - startX,
          origin.y + ev.clientY - startY,
          vw.width,
          vw.height,
        ),
      );
    });
  };

  const startResize = (
    dir: ChatWindowResizeDir,
    event: PointerEvent | MouseEvent,
  ): void => {
    if (typeof window === "undefined") return;
    event.stopPropagation?.();
    const origin = options.getBox();
    const startX = event.clientX;
    const startY = event.clientY;
    beginGesture(event, (ev) => {
      const vw = viewport();
      const result = resizeChatWindowBox(
        dir,
        origin,
        { dx: ev.clientX - startX, dy: ev.clientY - startY },
        vw.width,
        vw.height,
      );
      if (result.movedPos) options.onPos?.(result.pos);
      options.onSize?.(result.size);
    });
  };

  const handleKeydown = (event: KeyboardEvent): void => {
    const step = event.shiftKey
      ? CHAT_WINDOW_KEY_STEP_LARGE
      : CHAT_WINDOW_KEY_STEP;
    let dx = 0;
    let dy = 0;
    if (event.key === "ArrowRight") dx = step;
    else if (event.key === "ArrowLeft") dx = -step;
    else if (event.key === "ArrowDown") dy = step;
    else if (event.key === "ArrowUp") dy = -step;
    else return;
    event.preventDefault();
    const vw = viewport();
    const result = resizeChatWindowBox(
      "se",
      options.getBox(),
      { dx, dy },
      vw.width,
      vw.height,
    );
    if (result.movedPos) options.onPos?.(result.pos);
    options.onSize?.(result.size);
  };

  return { startDrag, startResize, handleKeydown };
}
