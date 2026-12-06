import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdChatTool from "../../src/components/VdChatTool.vue";

describe("VdChatTool", () => {
  it("auto-opens while running with the tool name and caption", () => {
    const wrapper = mount(VdChatTool, {
      props: {
        tool: "web_search",
        state: "input-available",
        args: { q: "vd3" },
      },
    });
    const toggle = wrapper.get(".vd-chat-tool-toggle");
    expect(toggle.attributes("aria-expanded")).toBe("true");
    expect(wrapper.get(".vd-chat-tool-name").text()).toBe("web_search");
    expect(wrapper.get(".vd-chat-tool-caption").text()).toBe("Running…");
    expect(wrapper.get(".vd-chat-tool").attributes("data-tool")).toBe(
      "web_search",
    );
  });

  it("collapses on output-available and shows result JSON when opened", async () => {
    const wrapper = mount(VdChatTool, {
      props: { tool: "calc", state: "output-available", result: { ok: true } },
    });
    expect(
      wrapper.get(".vd-chat-tool-toggle").attributes("aria-expanded"),
    ).toBe("false");
    expect(wrapper.get(".vd-chat-tool-caption").text()).toBe("Completed");
    await wrapper.get(".vd-chat-tool-toggle").trigger("click");
    const json = wrapper.get(".vd-chat-tool-json").html();
    expect(json).toContain("ok");
    expect(json).toContain("vd-tk-");
  });

  it("shows the error state", () => {
    const wrapper = mount(VdChatTool, {
      props: { tool: "calc", state: "output-error", error: "bad args" },
    });
    expect(wrapper.get(".vd-chat-tool").classes()).toContain("is-output-error");
    expect(wrapper.get(".vd-chat-tool-caption").text()).toBe("Failed");
  });

  it("emits update:open on toggle", async () => {
    const wrapper = mount(VdChatTool, {
      props: { tool: "t", state: "input-available" },
    });
    await wrapper.get(".vd-chat-tool-toggle").trigger("click");
    expect(wrapper.emitted("update:open")![0]).toEqual([false]);
  });
});
