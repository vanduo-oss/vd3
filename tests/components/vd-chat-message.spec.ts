import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdChatMessage from "../../src/components/VdChatMessage.vue";
import { createTextMessage, type ChatMessage } from "../../src/chat/types";

const userMsg = (): ChatMessage =>
  createTextMessage("user", "hello there", "u1");
const assistantMsg = (): ChatMessage =>
  createTextMessage("assistant", "hi **human**", "a1");

describe("VdChatMessage", () => {
  it("renders an article.vd-chat-message with role default side", () => {
    const user = mount(VdChatMessage, { props: { message: userMsg() } });
    expect(user.get("article.vd-chat-message").attributes("data-side")).toBe(
      "right",
    );
    expect(user.get("article").attributes("data-role")).toBe("user");
    expect(user.get("article").classes()).toContain("vd-chat-message-soft");

    const assistant = mount(VdChatMessage, {
      props: { message: assistantMsg() },
    });
    expect(assistant.get("article").attributes("data-side")).toBe("left");
    expect(assistant.get("article").classes()).toContain(
      "vd-chat-message-naked",
    );
  });

  it("honors side/variant overrides", () => {
    const wrapper = mount(VdChatMessage, {
      props: { message: userMsg(), side: "left", variant: "solid" },
    });
    const article = wrapper.get("article");
    expect(article.attributes("data-side")).toBe("left");
    expect(article.classes()).toContain("vd-chat-message-solid");
  });

  it("renders text parts through VdMarkdown", () => {
    const wrapper = mount(VdChatMessage, {
      props: { message: assistantMsg() },
    });
    expect(wrapper.get(".vd-chat-message-body .vd-markdown").html()).toContain(
      "<strong>human</strong>",
    );
  });

  it("renders reasoning/tool/source/file parts with their components", () => {
    const msg: ChatMessage = {
      id: "m1",
      role: "assistant",
      parts: [
        { type: "reasoning", text: "thinking…", state: "done" },
        { type: "text", text: "answer" },
        {
          type: "tool",
          tool: "web_search",
          state: "output-available",
          result: { n: 1 },
        },
        { type: "source", url: "https://a.dev", title: "A" },
        { type: "file", name: "doc.pdf", mediaType: "application/pdf" },
      ],
    };
    const wrapper = mount(VdChatMessage, { props: { message: msg } });
    expect(wrapper.find(".vd-chat-reasoning").exists()).toBe(true);
    expect(wrapper.find(".vd-chat-tool").exists()).toBe(true);
    expect(wrapper.get(".vd-chat-message-source").attributes("href")).toBe(
      "https://a.dev",
    );
    expect(wrapper.find(".vd-chat-attachment").exists()).toBe(true);
    expect(wrapper.find(".vd-chat-message-files").exists()).toBe(true);
  });

  it("renders action buttons with aria-label and emits action on click", async () => {
    const onClick = (m: ChatMessage) => m.id;
    const wrapper = mount(VdChatMessage, {
      props: {
        message: assistantMsg(),
        actions: [{ label: "Copy", icon: "copy", onClick }],
      },
    });
    const btn = wrapper.get(".vd-chat-message-action");
    expect(btn.attributes("aria-label")).toBe("Copy");
    await btn.trigger("click");
    expect(wrapper.emitted("action")).toHaveLength(1);
    expect(wrapper.emitted("action")![0][0]).toMatchObject({
      action: { label: "Copy" },
      message: { id: "a1" },
    });
  });

  it("hides actions and leading in compact mode", () => {
    const wrapper = mount(VdChatMessage, {
      props: {
        message: assistantMsg(),
        compact: true,
        avatar: { icon: "bot" },
        actions: [{ label: "Copy", icon: "copy" }],
      },
    });
    expect(wrapper.get("article").classes()).toContain("is-compact");
    expect(wrapper.find(".vd-chat-message-leading").exists()).toBe(false);
    expect(wrapper.find(".vd-chat-message-actions").exists()).toBe(false);
  });

  it("renders createdAt as a time element", () => {
    const msg = assistantMsg();
    msg.createdAt = new Date("2026-12-06T14:30:00").getTime();
    const wrapper = mount(VdChatMessage, { props: { message: msg } });
    const time = wrapper.get("time.vd-chat-message-time");
    expect(time.attributes("datetime")).toBe(
      new Date(msg.createdAt).toISOString(),
    );
    expect(time.text()).toMatch(/\d{2}:\d{2}/);
  });

  it("content slot overrides the whole body", () => {
    const wrapper = mount(VdChatMessage, {
      props: { message: assistantMsg() },
      slots: { content: "custom body" },
    });
    expect(wrapper.get(".vd-chat-message-body").text()).toBe("custom body");
    expect(wrapper.find(".vd-markdown").exists()).toBe(false);
  });
});
