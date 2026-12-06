import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdChatPrompt from "../../src/components/VdChatPrompt.vue";

describe("VdChatPrompt", () => {
  it("renders a form with an accessible autogrowing textarea bound to modelValue", async () => {
    const wrapper = mount(VdChatPrompt, {
      props: { modelValue: "hello", placeholder: "Type…", label: "Message" },
    });
    const form = wrapper.find("form.vd-chat-prompt");
    const textarea = wrapper.get("textarea.vd-chat-prompt-input");
    expect(form.exists()).toBe(true);
    expect(textarea.attributes("aria-label")).toBe("Message");
    expect(textarea.attributes("placeholder")).toBe("Type…");
    expect((textarea.element as HTMLTextAreaElement).value).toBe("hello");
    await textarea.setValue("world");
    expect(wrapper.emitted("update:modelValue")![0]).toEqual(["world"]);
  });

  it("Enter submits with { text, files } and clears the draft; Shift+Enter does not", async () => {
    const wrapper = mount(VdChatPrompt, { props: { modelValue: "hi" } });
    const textarea = wrapper.get("textarea");
    await textarea.trigger("keydown", { key: "Enter", shiftKey: true });
    expect(wrapper.emitted("submit")).toBeUndefined();
    await textarea.trigger("keydown", { key: "Enter" });
    expect(wrapper.emitted("submit")).toHaveLength(1);
    expect(wrapper.emitted("submit")![0][0]).toMatchObject({ text: "hi", files: [] });
    expect(wrapper.emitted("update:modelValue")!.at(-1)).toEqual([""]);
  });

  it("does not submit empty text without files", async () => {
    const wrapper = mount(VdChatPrompt, { props: { modelValue: "   " } });
    await wrapper.get("textarea").trigger("keydown", { key: "Enter" });
    expect(wrapper.emitted("submit")).toBeUndefined();
  });

  it("renders the default footer with a status-aware VdChatPromptSubmit", async () => {
    const wrapper = mount(VdChatPrompt, {
      props: { modelValue: "x", status: "streaming" },
    });
    const submit = wrapper.get(".vd-chat-prompt-submit");
    expect(submit.attributes("aria-label")).toBe("Stop");
    await submit.trigger("click");
    expect(wrapper.emitted("stop")).toHaveLength(1);
  });

  it("re-emits submit/stop/reload from the default submit button", async () => {
    const ready = mount(VdChatPrompt, { props: { modelValue: "x", status: "ready" } });
    await ready.get(".vd-chat-prompt-submit").trigger("click");
    expect(ready.emitted("submit")).toHaveLength(1);

    const errored = mount(VdChatPrompt, { props: { modelValue: "x", status: "error" } });
    await errored.get(".vd-chat-prompt-submit").trigger("click");
    expect(errored.emitted("reload")).toHaveLength(1);
  });

  it("shows the attach button only when allowAttachments and emits update:files on pick", async () => {
    const wrapper = mount(VdChatPrompt, {
      props: { modelValue: "", allowAttachments: true, files: [] },
    });
    expect(wrapper.find(".vd-chat-prompt-attach").exists()).toBe(true);
    const input = wrapper.get("input[type=file]");
    const file = new File(["x"], "a.txt", { type: "text/plain" });
    Object.defineProperty(input.element, "files", { value: [file], configurable: true });
    await input.trigger("change");
    expect(wrapper.emitted("update:files")![0][0]).toEqual([file]);
    expect(wrapper.emitted("attach")![0][0]).toEqual([file]);

    const noAttach = mount(VdChatPrompt, { props: { modelValue: "" } });
    expect(noAttach.find(".vd-chat-prompt-attach").exists()).toBe(false);
  });

  it("renders attachment chips for v-model:files and removes on click", async () => {
    const file = new File(["x"], "a.txt", { type: "text/plain" });
    const wrapper = mount(VdChatPrompt, {
      props: { modelValue: "", files: [file] },
    });
    expect(wrapper.get(".vd-chat-attachment").text()).toContain("a.txt");
    await wrapper.get(".vd-chat-attachment-remove").trigger("click");
    expect(wrapper.emitted("update:files")![0][0]).toEqual([]);
  });
});
