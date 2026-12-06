import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdChat from "../../src/components/VdChat.vue";

describe("VdChat", () => {
  it("renders .vd-chat with header/body/footer regions from slots", () => {
    const wrapper = mount(VdChat, {
      slots: {
        header: "Chat title",
        default: "messages here",
        prompt: "composer here",
      },
    });
    expect(wrapper.find(".vd-chat").exists()).toBe(true);
    expect(wrapper.get(".vd-chat-header").text()).toBe("Chat title");
    expect(wrapper.get(".vd-chat-body").text()).toBe("messages here");
    expect(wrapper.get(".vd-chat-footer").text()).toBe("composer here");
  });

  it("omits header/footer when slots are absent and applies is-compact", () => {
    const wrapper = mount(VdChat, {
      props: { compact: true },
      slots: { default: "body" },
    });
    expect(wrapper.find(".vd-chat-header").exists()).toBe(false);
    expect(wrapper.find(".vd-chat-footer").exists()).toBe(false);
    expect(wrapper.get(".vd-chat").classes()).toContain("is-compact");
  });
});
