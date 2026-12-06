import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdChatPromptSubmit from "../../src/components/VdChatPromptSubmit.vue";

describe("VdChatPromptSubmit", () => {
  it("ready → send icon/label, click emits submit", async () => {
    const wrapper = mount(VdChatPromptSubmit, { props: { status: "ready" } });
    const btn = wrapper.get("button.vd-chat-prompt-submit");
    expect(btn.attributes("aria-label")).toBe("Send");
    await btn.trigger("click");
    expect(wrapper.emitted("submit")).toHaveLength(1);
    expect(wrapper.emitted("stop")).toBeUndefined();
  });

  it.each(["submitted", "streaming"] as const)(
    "%s → stop icon/label, click emits stop",
    async (status) => {
      const wrapper = mount(VdChatPromptSubmit, { props: { status } });
      const btn = wrapper.get("button");
      expect(btn.attributes("aria-label")).toBe("Stop");
      await btn.trigger("click");
      expect(wrapper.emitted("stop")).toHaveLength(1);
    },
  );

  it("error → retry label, click emits reload", async () => {
    const wrapper = mount(VdChatPromptSubmit, { props: { status: "error" } });
    const btn = wrapper.get("button");
    expect(btn.attributes("aria-label")).toBe("Retry");
    await btn.trigger("click");
    expect(wrapper.emitted("reload")).toHaveLength(1);
  });

  it("respects disabled", async () => {
    const wrapper = mount(VdChatPromptSubmit, {
      props: { status: "ready", disabled: true },
    });
    expect(wrapper.get("button").attributes("disabled")).toBeDefined();
    await wrapper.get("button").trigger("click");
    expect(wrapper.emitted("submit")).toBeUndefined();
  });
});
