import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdChatShimmer from "../../src/components/VdChatShimmer.vue";

describe("VdChatShimmer", () => {
  it("renders .vd-chat-shimmer with default text", () => {
    const wrapper = mount(VdChatShimmer);
    const el = wrapper.get(".vd-chat-shimmer");
    expect(el.text()).toBe("Loading");
  });

  it("renders custom text", () => {
    const wrapper = mount(VdChatShimmer, { props: { text: "Thinking" } });
    expect(wrapper.get(".vd-chat-shimmer").text()).toBe("Thinking");
  });
});
