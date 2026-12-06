import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdChatTyping from "../../src/components/VdChatTyping.vue";

describe("VdChatTyping", () => {
  it("renders role=status with three dots and a screen-reader label", () => {
    const wrapper = mount(VdChatTyping);
    const el = wrapper.get(".vd-chat-typing");
    expect(el.attributes("role")).toBe("status");
    expect(wrapper.findAll(".vd-chat-typing-dot")).toHaveLength(3);
    expect(wrapper.get(".vd-visually-hidden").text()).toBe(
      "Assistant is typing",
    );
  });

  it("accepts a custom label", () => {
    const wrapper = mount(VdChatTyping, { props: { label: "Working on it" } });
    expect(wrapper.get(".vd-visually-hidden").text()).toBe("Working on it");
  });
});
