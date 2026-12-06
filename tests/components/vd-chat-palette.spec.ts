import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdChatPalette from "../../src/components/VdChatPalette.vue";

describe("VdChatPalette", () => {
  it("modal variant renders content inside VdModal when open", () => {
    const wrapper = mount(VdChatPalette, {
      props: { open: true, variant: "modal", title: "Assistant" },
      slots: { default: "chat content" },
      global: { stubs: { teleport: true } },
    });
    expect(wrapper.find(".vd-chat-palette-modal").exists()).toBe(true);
    expect(wrapper.text()).toContain("chat content");
  });

  it("drawer variant uses VdOffcanvas with the side placement", () => {
    const wrapper = mount(VdChatPalette, {
      props: { open: true, variant: "drawer", side: "left" },
      slots: { default: "drawer chat" },
      global: { stubs: { teleport: true } },
    });
    expect(wrapper.find(".vd-chat-palette-drawer").exists()).toBe(true);
  });

  it("floating variant renders a positioned dialog with header, resize edges and handle", () => {
    const wrapper = mount(VdChatPalette, {
      props: {
        open: true,
        variant: "floating",
        title: "Assistant",
        pos: { x: 200, y: 120 },
        windowSize: { width: 500, height: 600 },
      },
      slots: { default: "floating chat" },
    });
    const panel = wrapper.get(".vd-chat-palette-floating");
    expect(panel.attributes("role")).toBe("dialog");
    expect(panel.attributes("aria-label")).toBe("Assistant");
    expect(panel.attributes("style")).toContain("left: 200px");
    expect(panel.attributes("style")).toContain("top: 120px");
    expect(panel.attributes("style")).toContain("width: 500px");
    expect(panel.attributes("style")).toContain("height: 600px");
    expect(wrapper.get(".vd-chat-palette-title").text()).toContain("Assistant");
    expect(wrapper.findAll(".vd-chat-palette-resize-edge")).toHaveLength(7);
    const handle = wrapper.get(".vd-chat-palette-resize-handle");
    expect(handle.attributes("aria-label")).toBe("Resize chat");
    expect(handle.attributes("data-resize-dir")).toBe("se");
  });

  it("floating close button emits update:open=false and close", async () => {
    const wrapper = mount(VdChatPalette, {
      props: { open: true, variant: "floating" },
      slots: { default: "x" },
    });
    await wrapper.get(".vd-chat-palette-close").trigger("click");
    expect(wrapper.emitted("update:open")![0]).toEqual([false]);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });

  it("floating header drag emits clamped update:pos", async () => {
    const wrapper = mount(VdChatPalette, {
      props: {
        open: true,
        variant: "floating",
        pos: { x: 100, y: 100 },
        windowSize: { width: 420, height: 580 },
      },
      slots: { default: "x" },
    });
    const header = wrapper.get(".vd-chat-palette-header");
    await header.trigger("pointerdown", { clientX: 150, clientY: 150, button: 0 });
    window.dispatchEvent(
      new MouseEvent("pointermove", { clientX: 50, clientY: 50, button: 0 }),
    );
    const emitted = wrapper.emitted("update:pos");
    expect(emitted).toBeTruthy();
    expect(emitted![emitted!.length - 1][0]).toEqual({ x: 8, y: 8 });
    window.dispatchEvent(new MouseEvent("pointerup", { clientX: 50, clientY: 50 }));
  });

  it("floating se handle keyboard resize emits update:windowSize", async () => {
    const wrapper = mount(VdChatPalette, {
      props: {
        open: true,
        variant: "floating",
        pos: { x: 100, y: 100 },
        windowSize: { width: 420, height: 580 },
      },
      slots: { default: "x" },
    });
    await wrapper
      .get(".vd-chat-palette-resize-handle")
      .trigger("keydown", { key: "ArrowRight" });
    const emitted = wrapper.emitted("update:windowSize");
    expect(emitted).toBeTruthy();
    expect(emitted![emitted!.length - 1][0]).toMatchObject({ width: 444 });
  });

  it("provides compact to descendants and marks palette content compact", () => {
    const wrapper = mount(VdChatPalette, {
      props: { open: true, variant: "floating", compact: true },
      slots: { default: "x" },
    });
    expect(wrapper.get(".vd-chat-palette-floating").classes()).toContain("is-compact");
  });

  it("renders nothing floating when closed", () => {
    const wrapper = mount(VdChatPalette, {
      props: { open: false, variant: "floating" },
      slots: { default: "x" },
    });
    expect(wrapper.find(".vd-chat-palette-floating").exists()).toBe(false);
  });
});
