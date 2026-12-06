/**
 * Pure geometry for the draggable / resizable floating chat window
 * (`VdChatPalette variant="floating"`). No DOM access — fully unit-testable.
 *
 * The clamping rules mirror the proven oolaflow floating chat window:
 * 8px viewport margin, min 280×320, max 2400×2000, and west/north resize
 * edges move the position so the opposite edge stays fixed.
 */

export interface ChatWindowPoint {
  x: number;
  y: number;
}

export interface ChatWindowSize {
  width: number;
  height: number;
}

export interface ChatWindowBox extends ChatWindowPoint, ChatWindowSize {}

export type ChatWindowResizeDir =
  "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";

export const CHAT_WINDOW_RESIZE_DIRS: readonly ChatWindowResizeDir[] = [
  "n",
  "s",
  "e",
  "w",
  "nw",
  "ne",
  "sw",
  "se",
];

export const CHAT_WINDOW_MIN_SIZE: ChatWindowSize = { width: 280, height: 320 };
export const CHAT_WINDOW_MAX_SIZE: ChatWindowSize = {
  width: 2400,
  height: 2000,
};
export const CHAT_WINDOW_VIEWPORT_MARGIN = 8;
export const DEFAULT_CHAT_WINDOW_POS: ChatWindowPoint = { x: 116, y: 80 };
export const DEFAULT_CHAT_WINDOW_SIZE: ChatWindowSize = {
  width: 420,
  height: 580,
};

/** Keyboard resize steps on the handle (Shift = coarse). */
export const CHAT_WINDOW_KEY_STEP = 24;
export const CHAT_WINDOW_KEY_STEP_LARGE = 48;

const num = (value: unknown, fallback: number): number =>
  Number.isFinite(Number(value)) ? Number(value) : fallback;

/** Clamp a point so the window keeps at least the margin inside the viewport. */
export function clampChatWindowPoint(
  x: unknown,
  y: unknown,
  viewportWidth = 1280,
  viewportHeight = 800,
  margin = CHAT_WINDOW_VIEWPORT_MARGIN,
): ChatWindowPoint {
  const vw = num(viewportWidth, 1280);
  const vh = num(viewportHeight, 800);
  const maxX = Math.max(margin, vw - margin);
  const maxY = Math.max(margin, vh - margin);
  return {
    x: Math.round(Math.min(maxX, Math.max(margin, num(x, margin)))),
    y: Math.round(Math.min(maxY, Math.max(margin, num(y, margin)))),
  };
}

/** Clamp a size to [MIN, min(MAX, viewport - pos - margin)]. */
export function clampChatWindowSize(
  width: unknown,
  height: unknown,
  viewportWidth = 1280,
  viewportHeight = 800,
  x: unknown = CHAT_WINDOW_VIEWPORT_MARGIN,
  y: unknown = CHAT_WINDOW_VIEWPORT_MARGIN,
  margin = CHAT_WINDOW_VIEWPORT_MARGIN,
): ChatWindowSize {
  const vw = num(viewportWidth, 1280);
  const vh = num(viewportHeight, 800);
  const safeX = Math.max(margin, num(x, margin));
  const safeY = Math.max(margin, num(y, margin));
  const maxW = Math.min(
    CHAT_WINDOW_MAX_SIZE.width,
    Math.max(CHAT_WINDOW_MIN_SIZE.width, vw - safeX - margin),
  );
  const maxH = Math.min(
    CHAT_WINDOW_MAX_SIZE.height,
    Math.max(CHAT_WINDOW_MIN_SIZE.height, vh - safeY - margin),
  );
  return {
    width: Math.round(
      Math.min(
        maxW,
        Math.max(
          CHAT_WINDOW_MIN_SIZE.width,
          num(width, CHAT_WINDOW_MIN_SIZE.width),
        ),
      ),
    ),
    height: Math.round(
      Math.min(
        maxH,
        Math.max(
          CHAT_WINDOW_MIN_SIZE.height,
          num(height, CHAT_WINDOW_MIN_SIZE.height),
        ),
      ),
    ),
  };
}

export interface ChatWindowResizeResult {
  /** True when a w/n edge moved the position. */
  movedPos: boolean;
  pos: ChatWindowPoint;
  size: ChatWindowSize;
}

/**
 * Apply a pointer delta to one resize edge. `dir` combines n/s/e/w; w and n
 * edges move `pos` so the opposite edge stays fixed. Result is clamped.
 */
export function resizeChatWindowBox(
  dir: ChatWindowResizeDir | string,
  origin: Partial<ChatWindowBox> | null | undefined,
  delta: { dx?: number; dy?: number } | null | undefined,
  viewportWidth = 1280,
  viewportHeight = 800,
  margin = CHAT_WINDOW_VIEWPORT_MARGIN,
): ChatWindowResizeResult {
  const originX = Math.round(num(origin?.x, DEFAULT_CHAT_WINDOW_POS.x));
  const originY = Math.round(num(origin?.y, DEFAULT_CHAT_WINDOW_POS.y));
  const originW = Math.round(
    num(origin?.width, DEFAULT_CHAT_WINDOW_SIZE.width),
  );
  const originH = Math.round(
    num(origin?.height, DEFAULT_CHAT_WINDOW_SIZE.height),
  );
  const originRight = originX + originW;
  const originBottom = originY + originH;
  const dx = num(delta?.dx, 0);
  const dy = num(delta?.dy, 0);

  let nextX = originX;
  let nextY = originY;
  let nextW = originW;
  let nextH = originH;
  let movedPos = false;

  if (dir.includes("e")) nextW = originW + dx;
  if (dir.includes("s")) nextH = originH + dy;
  if (dir.includes("w")) {
    movedPos = true;
    const maxLeft = Math.max(margin, originRight - CHAT_WINDOW_MIN_SIZE.width);
    nextX = Math.round(Math.min(maxLeft, Math.max(margin, originX + dx)));
    nextW = originRight - nextX;
  }
  if (dir.includes("n")) {
    movedPos = true;
    const maxTop = Math.max(margin, originBottom - CHAT_WINDOW_MIN_SIZE.height);
    nextY = Math.round(Math.min(maxTop, Math.max(margin, originY + dy)));
    nextH = originBottom - nextY;
  }

  return {
    movedPos,
    pos: clampChatWindowPoint(
      nextX,
      nextY,
      viewportWidth,
      viewportHeight,
      margin,
    ),
    size: clampChatWindowSize(
      nextW,
      nextH,
      viewportWidth,
      viewportHeight,
      nextX,
      nextY,
      margin,
    ),
  };
}
