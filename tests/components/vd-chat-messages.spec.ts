import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick } from "vue";
import VdChatMessages from "../../src/components/VdChatMessages.vue";
import { createTextMessage } from "../../src/chat/types";
import { useChat } from "../../src/composables/useChat";

const twoMessages = () => [
  createTextMessage("user", "hi", "u1"),
  createTextMessage("assistant", "hello", "a1"),
];

describe("VdChatMessages", () => {
  it("renders a role=log aria-live region with one message per entry", () => {
    const wrapper = mount(VdChatMessages, { props: { messages: twoMessages() } });
    const region = wrapper.get("section.vd-chat-messages");
    expect(region.attributes("role")).toBe("log");
    expect(region.attributes("aria-live")).toBe("polite");
    expect(region.attributes("aria-label")).toBe("Chat messages");
    expect(wrapper.findAll("article.vd-chat-message")).toHaveLength(2);
    expect(wrapper.findAll("article.vd-chat-message")[0].attributes("data-side")).toBe("right");
    expect(wrapper.findAll("article.vd-chat-message")[1].attributes("data-side")).toBe("left");
  });

  it("shows the typing indicator while status=submitted", () => {
    const wrapper = mount(VdChatMessages, {
      props: { messages: twoMessages(), status: "submitted" },
    });
    expect(wrapper.find(".vd-chat-typing").exists()).toBe(true);
    expect(wrapper.get(".vd-chat-typing").attributes("role")).toBe("status");
  });

  it("hides the indicator when ready and messages have content", () => {
    const wrapper = mount(VdChatMessages, {
      props: { messages: twoMessages(), status: "ready" },
    });
    expect(wrapper.find(".vd-chat-typing").exists()).toBe(false);
  });

  it("renders the empty slot when there are no messages", () => {
    const wrapper = mount(VdChatMessages, {
      props: { messages: [] },
      slots: { empty: "Nothing here yet" },
    });
    expect(wrapper.text()).toContain("Nothing here yet");
    expect(wrapper.find("article.vd-chat-message").exists()).toBe(false);
  });

  it("applies per-role user/assistant overrides", () => {
    const wrapper = mount(VdChatMessages, {
      props: {
        messages: twoMessages(),
        user: { side: "left", variant: "outline" },
        assistant: { avatar: { icon: "bot" } },
      },
    });
    const [user, assistant] = wrapper.findAll("article.vd-chat-message");
    expect(user.attributes("data-side")).toBe("left");
    expect(user.classes()).toContain("vd-chat-message-outline");
    expect(assistant.find(".vd-chat-message-avatar-icon").exists()).toBe(true);
  });

  it("supports the message slot for custom rendering", () => {
    const wrapper = mount(VdChatMessages, {
      props: { messages: twoMessages() },
      slots: {
        message: `<template #message="{ message }"><div class="custom">{{ message.role }}</div></template>`,
      },
    });
    expect(wrapper.findAll(".custom")).toHaveLength(2);
    expect(wrapper.find("article.vd-chat-message").exists()).toBe(false);
  });

  it("auto-scrolls to bottom on new messages when near the bottom", async () => {
    const wrapper = mount(VdChatMessages, {
      props: { messages: twoMessages() },
      attachTo: document.body,
    });
    const scroller = wrapper.get(".vd-chat-messages-scroll").element as HTMLElement;
    scroller.scrollTo = ((opts?: ScrollToOptions | number, y?: number) => {
      scroller.scrollTop =
        typeof opts === "number" ? opts : ((opts?.top as number) ?? y ?? 0);
    }) as typeof scroller.scrollTo;
    Object.defineProperty(scroller, "scrollHeight", { value: 1000, configurable: true });
    Object.defineProperty(scroller, "clientHeight", { value: 200, configurable: true });
    scroller.scrollTop = 800; // at bottom
    await wrapper.setProps({
      messages: [...twoMessages(), createTextMessage("user", "more", "u2")],
    });
    await nextTick();
    await new Promise((r) => setTimeout(r, 10));
    expect(scroller.scrollTop).toBe(1000);
    wrapper.unmount();
  });

  it("re-renders streamed assistant parts in the DOM (reactive proxy streaming)", async () => {
    // Regression: useChat used to mutate the raw assistant object captured
    // before push, so streamed deltas never triggered component re-renders.
    const chat = useChat({
      transport: async (_messages, ctx) => {
        for (const word of ["Hello", " ", "world"]) {
          await new Promise((r) => setTimeout(r, 5));
          ctx.onDelta(word);
        }
      },
    });
    const Host = defineComponent({
      setup() {
        return () =>
          h(VdChatMessages, {
            messages: chat.messages.value,
            status: chat.status.value,
          });
      },
    });
    const wrapper = mount(Host, { attachTo: document.body });
    void chat.send("hi");
    await new Promise((r) => setTimeout(r, 100));
    await nextTick();
    const assistant = wrapper.findAll("article.vd-chat-message").at(-1)!;
    const md = assistant.find(".vd-markdown");
    expect(md.exists()).toBe(true);
    expect(md.text()).toContain("Hello world");
    wrapper.unmount();
  });
});
