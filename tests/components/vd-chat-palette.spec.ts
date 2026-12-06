import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { mount, type VueWrapper } from "@vue/test-utils";
import VdChatPalette from "../../src/components/VdChatPalette.vue";

const origInnerWidth = window.innerWidth;
const origInnerHeight = window.innerHeight;
const mountedWrappers: VueWrapper[] = [];

// Teleport is stubbed so floating palette markup stays inside the wrapper.
type PaletteProps = InstanceType<typeof VdChatPalette>["$props"];

const mountPalette = (
  props: PaletteProps,
  slots: Record<string, string> = { default: "x" },
  stubTeleport = true,
): VueWrapper => {
  const wrapper = mount(VdChatPalette, {
    props,
    slots,
    ...(stubTeleport ? { global: { stubs: { teleport: true } } } : {}),
  });
  mountedWrappers.push(wrapper);
  return wrapper;
};

describe("VdChatPalette", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    while (mountedWrappers.length) {
      mountedWrappers.pop()?.unmount();
    }
    Object.defineProperty(window, "innerWidth", {
      value: origInnerWidth,
      configurable: true,
    });
    Object.defineProperty(window, "innerHeight", {
      value: origInnerHeight,
      configurable: true,
    });
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("modal variant renders content inside VdModal when open and forwards close/compact", async () => {
    const wrapper = mountPalette(
      {
        open: true,
        variant: "modal",
        title: "Assistant",
        compact: true,
      },
      { default: "chat content" },
    );
    expect(wrapper.find(".vd-chat-palette-modal.is-compact").exists()).toBe(
      true,
    );
    expect(wrapper.text()).toContain("chat content");
    await wrapper
      .get('.vd-modal-header button[aria-label="Close"]')
      .trigger("click");
    expect(wrapper.emitted("update:open")?.[0]).toEqual([false]);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });

  it("drawer variant uses VdOffcanvas with the side placement and forwards close/compact", async () => {
    const wrapper = mountPalette(
      { open: true, variant: "drawer", side: "left", compact: true },
      { default: "drawer chat" },
    );
    expect(wrapper.find(".vd-chat-palette-drawer.is-compact").exists()).toBe(
      true,
    );
    await wrapper.get(".vd-sidenav-close").trigger("click");
    expect(wrapper.emitted("update:open")?.[0]).toEqual([false]);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });

  it("floating variant teleports dialog to document.body when not stubbed", () => {
    const wrapper = mountPalette(
      {
        open: true,
        variant: "floating",
        title: "Teleported",
      },
      { default: "teleported body" },
      false,
    );
    expect(wrapper.find(".vd-chat-palette-floating").exists()).toBe(false);
    const bodyPanel = document.body.querySelector(".vd-chat-palette-floating");
    expect(bodyPanel).not.toBeNull();
    expect(bodyPanel?.getAttribute("aria-label")).toBe("Teleported");
    expect(bodyPanel?.parentElement).toBe(document.body);
  });

  it("floating variant renders a positioned dialog with header, resize edges and handle", () => {
    const wrapper = mountPalette(
      {
        open: true,
        variant: "floating",
        title: "Assistant",
        pos: { x: 200, y: 120 },
        windowSize: { width: 500, height: 600 },
      },
      { default: "floating chat" },
    );
    const panel = wrapper.get(".vd-chat-palette-floating");
    expect(panel.attributes("role")).toBe("dialog");
    expect(panel.attributes("aria-label")).toBe("Assistant");
    expect(panel.attributes("style")).toContain("left: 200px");
    expect(panel.attributes("style")).toContain("top: 120px");
    expect(panel.attributes("style")).toContain("width: 500px");
    expect(panel.attributes("style")).toContain("height: 600px");
    expect(wrapper.get(".vd-chat-palette-title").text()).toContain("Assistant");
    expect(wrapper.find(".vd-chat-palette-title svg.vd-icon").exists()).toBe(
      true,
    );
    expect(wrapper.findAll(".vd-chat-palette-resize-edge")).toHaveLength(7);
    const handle = wrapper.get(".vd-chat-palette-resize-handle");
    expect(handle.attributes("aria-label")).toBe("Resize chat");
    expect(handle.attributes("data-resize-dir")).toBe("se");
  });

  it("floating close button emits update:open=false and close", async () => {
    const wrapper = mountPalette({ open: true, variant: "floating" });
    await wrapper.get(".vd-chat-palette-close").trigger("click");
    expect(wrapper.emitted("update:open")![0]).toEqual([false]);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });

  it("floating header drag emits clamped update:pos", async () => {
    const wrapper = mountPalette({
      open: true,
      variant: "floating",
      pos: { x: 100, y: 100 },
      windowSize: { width: 420, height: 580 },
    });
    const header = wrapper.get(".vd-chat-palette-header");
    await header.trigger("pointerdown", {
      clientX: 150,
      clientY: 150,
      button: 0,
    });
    window.dispatchEvent(
      new MouseEvent("pointermove", { clientX: 50, clientY: 50, button: 0 }),
    );
    const emitted = wrapper.emitted("update:pos");
    expect(emitted).toBeTruthy();
    expect(emitted![emitted!.length - 1][0]).toEqual({ x: 8, y: 8 });
    window.dispatchEvent(
      new MouseEvent("pointerup", { clientX: 50, clientY: 50 }),
    );
  });

  it("floating se handle keyboard resize emits update:windowSize", async () => {
    const wrapper = mountPalette({
      open: true,
      variant: "floating",
      pos: { x: 100, y: 100 },
      windowSize: { width: 420, height: 580 },
    });
    await wrapper
      .get(".vd-chat-palette-resize-handle")
      .trigger("keydown", { key: "ArrowRight" });
    const emitted = wrapper.emitted("update:windowSize");
    expect(emitted).toBeTruthy();
    expect(emitted![emitted!.length - 1][0]).toMatchObject({ width: 444 });
  });

  it("provides compact to descendants and marks palette content compact", () => {
    const wrapper = mountPalette({
      open: true,
      variant: "floating",
      compact: true,
    });
    expect(wrapper.get(".vd-chat-palette-floating").classes()).toContain(
      "is-compact",
    );
  });

  it("renders nothing floating when closed", () => {
    const wrapper = mountPalette({ open: false, variant: "floating" });
    expect(wrapper.find(".vd-chat-palette-floating").exists()).toBe(false);
  });

  it("clamps floating pos and windowSize within a narrow mobile viewport on mount and open", async () => {
    Object.defineProperty(window, "innerWidth", {
      value: 390,
      configurable: true,
    });
    Object.defineProperty(window, "innerHeight", {
      value: 844,
      configurable: true,
    });

    const mountedOpen = mountPalette({
      open: true,
      variant: "floating",
      pos: { x: 200, y: 400 },
      windowSize: { width: 420, height: 900 },
    });
    await nextTick();
    const style = mountedOpen
      .get(".vd-chat-palette-floating")
      .attributes("style");
    // Max width inside 390px viewport with 8px margins is 374px; x clamped to <= 390 - 374 = 16
    expect(style).toContain("width: 374px");
    expect(style).toContain("height: 828px");
    expect(style).toContain("left: 8px");
    expect(style).toContain("top: 8px");

    const toggledOpen = mountPalette({
      open: false,
      variant: "floating",
      pos: { x: 250, y: 500 },
      windowSize: { width: 420, height: 580 },
    });
    await toggledOpen.setProps({ open: true });
    await nextTick();
    const toggledStyle = toggledOpen
      .get(".vd-chat-palette-floating")
      .attributes("style");
    expect(toggledStyle).toContain("width: 374px");
    expect(toggledStyle).toContain("left: 8px");
    expect(toggledStyle).toContain("top: 256px");
  });

  it("syncs pos and windowSize props when updated", async () => {
    const wrapper = mountPalette({
      open: true,
      variant: "floating",
      pos: { x: 20, y: 30 },
      windowSize: { width: 400, height: 500 },
    });
    await wrapper.setProps({
      pos: { x: 80, y: 90 },
      windowSize: { width: 520, height: 620 },
    });
    const style = wrapper.get(".vd-chat-palette-floating").attributes("style");
    expect(style).toContain("left: 80px");
    expect(style).toContain("top: 90px");
    expect(style).toContain("width: 520px");
    expect(style).toContain("height: 620px");
  });

  it("resizes via edge and corner pointer gestures and emits update:pos + update:windowSize", async () => {
    const wrapper = mountPalette({
      open: true,
      variant: "floating",
      pos: { x: 100, y: 100 },
      windowSize: { width: 420, height: 580 },
    });
    // West edge resize moves pos.x and shrinks width
    await wrapper
      .get('[data-resize-dir="w"]')
      .trigger("pointerdown", { clientX: 100, clientY: 200, button: 0 });
    window.dispatchEvent(
      new MouseEvent("pointermove", { clientX: 140, clientY: 200, button: 0 }),
    );
    window.dispatchEvent(
      new MouseEvent("pointerup", { clientX: 140, clientY: 200 }),
    );
    expect(wrapper.emitted("update:pos")?.at(-1)?.[0]).toEqual({
      x: 140,
      y: 100,
    });
    expect(wrapper.emitted("update:windowSize")?.at(-1)?.[0]).toEqual({
      width: 380,
      height: 580,
    });

    // SE corner pointer resize updates windowSize
    await wrapper
      .get(".vd-chat-palette-resize-handle")
      .trigger("pointerdown", { clientX: 520, clientY: 680, button: 0 });
    window.dispatchEvent(
      new MouseEvent("pointermove", { clientX: 570, clientY: 710, button: 0 }),
    );
    window.dispatchEvent(
      new MouseEvent("pointerup", { clientX: 570, clientY: 710 }),
    );
    expect(wrapper.emitted("update:windowSize")?.at(-1)?.[0]).toEqual({
      width: 430,
      height: 610,
    });
  });

  it("respects draggable=false, resizable=false, and ignores drag on interactive header children", async () => {
    const wrapper = mountPalette({
      open: true,
      variant: "floating",
      draggable: false,
      resizable: false,
    });
    const panel = wrapper.get(".vd-chat-palette-floating");
    expect(panel.classes()).not.toContain("is-draggable");
    expect(panel.classes()).not.toContain("is-resizable");
    expect(wrapper.findAll(".vd-chat-palette-resize-edge")).toHaveLength(0);
    expect(wrapper.find(".vd-chat-palette-resize-handle").exists()).toBe(false);

    await wrapper
      .get(".vd-chat-palette-header")
      .trigger("pointerdown", { clientX: 50, clientY: 50, button: 0 });
    window.dispatchEvent(
      new MouseEvent("pointermove", { clientX: 90, clientY: 90, button: 0 }),
    );
    window.dispatchEvent(new MouseEvent("pointerup"));
    expect(wrapper.emitted("update:pos")).toBeUndefined();

    const interactive = mountPalette(
      { open: true, variant: "floating", draggable: true },
      {
        header: '<button type="button" class="hdr-btn">Menu</button>',
        default: "x",
      },
    );
    await interactive
      .get(".hdr-btn")
      .trigger("pointerdown", { clientX: 50, clientY: 50, button: 0 });
    window.dispatchEvent(
      new MouseEvent("pointermove", { clientX: 90, clientY: 90, button: 0 }),
    );
    window.dispatchEvent(new MouseEvent("pointerup"));
    expect(interactive.emitted("update:pos")).toBeUndefined();
  });

  it("restores and persists floating geometry in localStorage and tolerates storage errors", async () => {
    vi.useFakeTimers();
    localStorage.setItem(
      "vanduo-chat-demo",
      JSON.stringify({
        pos: { x: 42, y: 64 },
        size: { width: 480, height: 520 },
      }),
    );
    const wrapper = mountPalette({
      open: true,
      variant: "floating",
      persist: "demo",
    });
    await nextTick();
    const style = wrapper.get(".vd-chat-palette-floating").attributes("style");
    expect(style).toContain("left: 42px");
    expect(style).toContain("top: 64px");
    expect(style).toContain("width: 480px");
    expect(style).toContain("height: 520px");

    await wrapper
      .get(".vd-chat-palette-resize-handle")
      .trigger("keydown", { key: "ArrowRight" });
    vi.advanceTimersByTime(260);
    const persisted = JSON.parse(
      localStorage.getItem("vanduo-chat-demo") ?? "{}",
    ) as { pos?: { x: number }; size?: { width: number } };
    expect(persisted.size?.width).toBe(504);

    // Corrupted localStorage falls back cleanly without throwing
    localStorage.setItem("vanduo-chat-corrupt", "{bad-json");
    const corrupt = mountPalette({
      open: true,
      variant: "floating",
      persist: "corrupt",
    });
    expect(corrupt.find(".vd-chat-palette-floating").exists()).toBe(true);

    // Storage write errors (e.g. private browsing quota) are swallowed
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    await corrupt
      .get(".vd-chat-palette-resize-handle")
      .trigger("keydown", { key: "ArrowRight" });
    vi.advanceTimersByTime(260);
  });
});
