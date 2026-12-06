import { describe, expect, it, vi } from "vitest";
import { useChatWindow } from "../../src/composables/useChatWindow";
import type { ChatWindowBox } from "../../src/chat/window";

const box: ChatWindowBox = { x: 100, y: 100, width: 420, height: 580 };

const pointerEvent = (type: string, x: number, y: number): Event => {
  const ev = new MouseEvent(type, { clientX: x, clientY: y, button: 0 });
  return ev;
};

const setup = () => {
  const onPos = vi.fn();
  const onSize = vi.fn();
  const win = useChatWindow({
    getBox: () => ({ ...box }),
    onPos,
    onSize,
    viewport: () => ({ width: 1280, height: 800 }),
  });
  return { win, onPos, onSize };
};

describe("useChatWindow", () => {
  it("drag emits clamped positions and cleans up listeners", () => {
    const { win, onPos } = setup();
    win.startDrag(pointerEvent("pointerdown", 150, 150) as PointerEvent);
    window.dispatchEvent(pointerEvent("pointermove", 50, 60)); // dx=-100, dy=-90
    expect(onPos).toHaveBeenLastCalledWith({ x: 8, y: 10 });
    window.dispatchEvent(pointerEvent("pointermove", 400, 300)); // dx=+250, dy=+150
    expect(onPos).toHaveBeenLastCalledWith({ x: 350, y: 250 });
    window.dispatchEvent(pointerEvent("pointerup", 400, 300));
    onPos.mockClear();
    window.dispatchEvent(pointerEvent("pointermove", 500, 500));
    expect(onPos).not.toHaveBeenCalled();
  });

  it("ignores non-primary buttons", () => {
    const { win, onPos } = setup();
    const ev = new MouseEvent("pointerdown", {
      clientX: 150,
      clientY: 150,
      button: 2,
    });
    win.startDrag(ev as PointerEvent);
    window.dispatchEvent(pointerEvent("pointermove", 200, 200));
    expect(onPos).not.toHaveBeenCalled();
  });

  it("se resize emits size and keeps pos", () => {
    const { win, onSize, onPos } = setup();
    win.startResize(
      "se",
      pointerEvent("pointerdown", 500, 600) as PointerEvent,
    );
    window.dispatchEvent(pointerEvent("pointermove", 700, 700)); // dx=200 dy=100
    expect(onSize).toHaveBeenLastCalledWith({ width: 620, height: 680 });
    expect(onPos).not.toHaveBeenCalled();
    window.dispatchEvent(pointerEvent("pointerup", 700, 700));
  });

  it("w resize moves pos and keeps the right edge", () => {
    const { win, onSize, onPos } = setup();
    win.startResize("w", pointerEvent("pointerdown", 100, 300) as PointerEvent);
    window.dispatchEvent(pointerEvent("pointermove", 160, 300)); // dx=+60
    expect(onPos).toHaveBeenLastCalledWith({ x: 160, y: 100 });
    expect(onSize).toHaveBeenLastCalledWith({ width: 360, height: 580 });
    window.dispatchEvent(pointerEvent("pointerup", 160, 300));
  });

  it("keyboard resize steps 24px, 48px with Shift", () => {
    let current = { ...box };
    const onSize = vi.fn((size: { width: number; height: number }) => {
      current = { ...current, ...size };
    });
    const win = useChatWindow({
      getBox: () => ({ ...current }),
      onPos: vi.fn(),
      onSize,
      viewport: () => ({ width: 1280, height: 800 }),
    });
    win.handleKeydown(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    expect(onSize).toHaveBeenLastCalledWith({ width: 444, height: 580 });
    win.handleKeydown(
      new KeyboardEvent("keydown", { key: "ArrowDown", shiftKey: true }),
    );
    expect(onSize).toHaveBeenLastCalledWith({ width: 444, height: 628 });
  });

  it("ignores unrelated keys", () => {
    const { win, onSize } = setup();
    win.handleKeydown(new KeyboardEvent("keydown", { key: "Enter" }));
    expect(onSize).not.toHaveBeenCalled();
  });

  it("supports ArrowLeft and ArrowUp keyboard resizing and default window viewport", () => {
    const onPos = vi.fn();
    const onSize = vi.fn();
    const win = useChatWindow({
      getBox: () => ({ ...box }),
      onPos,
      onSize,
    });
    win.handleKeydown(new KeyboardEvent("keydown", { key: "ArrowLeft" }));
    expect(onSize).toHaveBeenLastCalledWith({ width: 396, height: 580 });
    win.handleKeydown(new KeyboardEvent("keydown", { key: "ArrowUp" }));
    expect(onSize).toHaveBeenLastCalledWith({ width: 420, height: 556 });
  });

  it("handles pointercancel cleanup, non-primary resize button, and nw edge movedPos", () => {
    const { win, onPos, onSize } = setup();
    const rightClick = new MouseEvent("pointerdown", {
      clientX: 100,
      clientY: 100,
      button: 2,
    });
    win.startResize("se", rightClick as PointerEvent);
    window.dispatchEvent(pointerEvent("pointermove", 200, 200));
    expect(onSize).not.toHaveBeenCalled();

    win.startResize(
      "nw",
      pointerEvent("pointerdown", 100, 100) as PointerEvent,
    );
    window.dispatchEvent(pointerEvent("pointermove", 120, 130));
    expect(onPos).toHaveBeenLastCalledWith({ x: 120, y: 130 });
    expect(onSize).toHaveBeenLastCalledWith({ width: 400, height: 550 });
    window.dispatchEvent(pointerEvent("pointercancel", 120, 130));
    onSize.mockClear();
    window.dispatchEvent(pointerEvent("pointermove", 150, 160));
    expect(onSize).not.toHaveBeenCalled();
  });

  it("clamps keyboard se resize at viewport edge without moving pos", () => {
    const onPos = vi.fn();
    const onSize = vi.fn();
    const win = useChatWindow({
      getBox: () => ({ x: 900, y: 300, width: 360, height: 480 }),
      onPos,
      onSize,
      viewport: () => ({ width: 1280, height: 800 }),
    });
    win.handleKeydown(
      new KeyboardEvent("keydown", { key: "ArrowRight", shiftKey: true }),
    );
    expect(onPos).not.toHaveBeenCalled();
    expect(onSize).toHaveBeenLastCalledWith({ width: 372, height: 480 });
  });
});
