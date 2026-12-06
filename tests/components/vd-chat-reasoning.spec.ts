import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdChatReasoning from "../../src/components/VdChatReasoning.vue";

describe("VdChatReasoning", () => {
  it("is open while streaming and labelled Thinking…", () => {
    const wrapper = mount(VdChatReasoning, {
      props: { text: "let me think", state: "streaming" },
    });
    const toggle = wrapper.get(".vd-chat-reasoning-toggle");
    expect(toggle.attributes("aria-expanded")).toBe("true");
    expect(toggle.text()).toContain("Thinking…");
    expect(wrapper.find(".vd-chat-reasoning-body").isVisible()).toBe(true);
  });

  it("collapses when done unless the user opened it", async () => {
    const wrapper = mount(VdChatReasoning, {
      props: { text: "done thinking", state: "done" },
    });
    const toggle = wrapper.get(".vd-chat-reasoning-toggle");
    expect(toggle.attributes("aria-expanded")).toBe("false");
    await toggle.trigger("click");
    expect(
      wrapper.get(".vd-chat-reasoning-toggle").attributes("aria-expanded"),
    ).toBe("true");
    expect(wrapper.emitted("update:open")![0]).toEqual([true]);
    await toggle.trigger("click");
    expect(
      wrapper.get(".vd-chat-reasoning-toggle").attributes("aria-expanded"),
    ).toBe("false");
  });

  it("switching back to streaming re-opens", async () => {
    const wrapper = mount(VdChatReasoning, {
      props: { text: "x", state: "done" },
    });
    await wrapper.setProps({ state: "streaming" });
    expect(
      wrapper.get(".vd-chat-reasoning-toggle").attributes("aria-expanded"),
    ).toBe("true");
  });

  it("renders the text as markdown in the body", () => {
    const wrapper = mount(VdChatReasoning, {
      props: { text: "**deep** thought", state: "streaming" },
    });
    expect(
      wrapper.get(".vd-chat-reasoning-body .vd-markdown").html(),
    ).toContain("<strong>deep</strong>");
  });

  it("shows duration when done", async () => {
    const wrapper = mount(VdChatReasoning, {
      props: { text: "x", state: "done", duration: 4 },
    });
    expect(wrapper.get(".vd-chat-reasoning-label").text()).toContain("(4s)");
  });
});
