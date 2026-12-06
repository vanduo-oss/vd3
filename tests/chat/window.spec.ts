import { describe, expect, it } from "vitest";
import {
  CHAT_WINDOW_MIN_SIZE,
  CHAT_WINDOW_VIEWPORT_MARGIN,
  clampChatWindowPoint,
  clampChatWindowSize,
  resizeChatWindowBox,
} from "../../src/chat/window";

describe("clampChatWindowPoint", () => {
  it("keeps points inside the viewport margin", () => {
    expect(clampChatWindowPoint(100, 100, 1280, 800)).toEqual({
      x: 100,
      y: 100,
    });
    expect(clampChatWindowPoint(-50, -50, 1280, 800)).toEqual({
      x: CHAT_WINDOW_VIEWPORT_MARGIN,
      y: CHAT_WINDOW_VIEWPORT_MARGIN,
    });
    expect(clampChatWindowPoint(99999, 99999, 1280, 800)).toEqual({
      x: 1280 - CHAT_WINDOW_VIEWPORT_MARGIN,
      y: 800 - CHAT_WINDOW_VIEWPORT_MARGIN,
    });
  });

  it("falls back to the margin for non-finite input", () => {
    expect(clampChatWindowPoint(Number.NaN, undefined, 1280, 800)).toEqual({
      x: CHAT_WINDOW_VIEWPORT_MARGIN,
      y: CHAT_WINDOW_VIEWPORT_MARGIN,
    });
  });
});

describe("clampChatWindowSize", () => {
  it("enforces the minimum size", () => {
    expect(clampChatWindowSize(10, 10, 1280, 800)).toEqual(
      CHAT_WINDOW_MIN_SIZE,
    );
  });

  it("clamps to the viewport minus position and margin", () => {
    const size = clampChatWindowSize(99999, 99999, 1280, 800, 8, 8);
    expect(size.width).toBe(1280 - 8 - CHAT_WINDOW_VIEWPORT_MARGIN);
    expect(size.height).toBe(800 - 8 - CHAT_WINDOW_VIEWPORT_MARGIN);
  });
});

describe("resizeChatWindowBox", () => {
  const origin = { x: 100, y: 100, width: 420, height: 580 };

  it("se grows width/height without moving pos", () => {
    const r = resizeChatWindowBox(
      "se",
      origin,
      { dx: 200, dy: 100 },
      1280,
      800,
    );
    expect(r.movedPos).toBe(false);
    expect(r.pos).toEqual({ x: 100, y: 100 });
    expect(r.size).toEqual({ width: 620, height: 680 });
  });

  it("w moves pos and keeps the right edge fixed", () => {
    const r = resizeChatWindowBox("w", origin, { dx: 50, dy: 0 }, 1280, 800);
    expect(r.movedPos).toBe(true);
    expect(r.pos).toEqual({ x: 150, y: 100 });
    expect(r.size.width).toBe(420 - 50);
  });

  it("n moves pos and keeps the bottom edge fixed", () => {
    const r = resizeChatWindowBox("n", origin, { dx: 0, dy: 30 }, 1280, 800);
    expect(r.movedPos).toBe(true);
    expect(r.pos).toEqual({ x: 100, y: 130 });
    expect(r.size.height).toBe(580 - 30);
  });

  it("never shrinks below the minimum (w edge clamps pos)", () => {
    const r = resizeChatWindowBox("w", origin, { dx: 9999, dy: 0 }, 1280, 800);
    expect(r.size.width).toBe(CHAT_WINDOW_MIN_SIZE.width);
    expect(r.pos.x).toBe(100 + 420 - CHAT_WINDOW_MIN_SIZE.width);
  });

  it("clamps growth to the viewport", () => {
    const r = resizeChatWindowBox(
      "se",
      origin,
      { dx: 99999, dy: 99999 },
      1280,
      800,
    );
    expect(r.size.width).toBeLessThanOrEqual(
      1280 - 100 - CHAT_WINDOW_VIEWPORT_MARGIN,
    );
    expect(r.size.height).toBeLessThanOrEqual(
      800 - 100 - CHAT_WINDOW_VIEWPORT_MARGIN,
    );
  });

  it("nw combines both edge behaviors", () => {
    const r = resizeChatWindowBox("nw", origin, { dx: 20, dy: 40 }, 1280, 800);
    expect(r.movedPos).toBe(true);
    expect(r.pos).toEqual({ x: 120, y: 140 });
    expect(r.size).toEqual({ width: 400, height: 540 });
  });
});
