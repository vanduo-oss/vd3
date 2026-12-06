import { afterEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import VdChatPrompt from "../../src/components/VdChatPrompt.vue";

describe("VdChatPrompt", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });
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
    expect(wrapper.emitted("submit")![0][0]).toMatchObject({
      text: "hi",
      files: [],
    });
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
    const ready = mount(VdChatPrompt, {
      props: { modelValue: "x", status: "ready" },
    });
    await ready.get(".vd-chat-prompt-submit").trigger("click");
    expect(ready.emitted("submit")).toHaveLength(1);

    const errored = mount(VdChatPrompt, {
      props: { modelValue: "x", status: "error" },
    });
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
    Object.defineProperty(input.element, "files", {
      value: [file],
      configurable: true,
    });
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

  it("creates, caches, and revokes object URLs for image attachments on remove and dispose", async () => {
    const createSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:img-1");
    const revokeSpy = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});
    const img = new File(["png"], "photo.png", { type: "image/png" });
    const wrapper = mount(VdChatPrompt, {
      props: { modelValue: "", files: [img] },
    });
    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(wrapper.get(".vd-chat-attachment-thumb").attributes("src")).toBe(
      "blob:img-1",
    );

    // Re-rendering reuses cached object URL instead of creating a new one
    await wrapper.setProps({ modelValue: "caption" });
    expect(createSpy).toHaveBeenCalledTimes(1);

    await wrapper.get(".vd-chat-attachment-remove").trigger("click");
    expect(revokeSpy).toHaveBeenCalledWith("blob:img-1");

    // Remaining image URLs are revoked on scope dispose
    createSpy.mockReturnValue("blob:img-2");
    const img2 = new File(["png"], "photo2.png", { type: "image/png" });
    const wrapper2 = mount(VdChatPrompt, {
      props: { modelValue: "", files: [img2] },
    });
    wrapper2.unmount();
    expect(revokeSpy).toHaveBeenCalledWith("blob:img-2");
  });

  it("respects submitOnEnter=false, autogrows with scrollHeight clamping, and handles multiple=false/empty file change", async () => {
    const wrapper = mount(VdChatPrompt, {
      props: {
        modelValue: "hello",
        submitOnEnter: false,
        allowAttachments: true,
        multiple: false,
        maxRows: 2,
      },
    });
    const textarea = wrapper.get("textarea").element as HTMLTextAreaElement;
    await wrapper.get("textarea").trigger("keydown", { key: "Enter" });
    expect(wrapper.emitted("submit")).toBeUndefined();

    // Autogrow clamping when scrollHeight exceeds maxRows height
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      lineHeight: "20px",
    } as CSSStyleDeclaration);
    Object.defineProperty(textarea, "scrollHeight", {
      value: 200,
      configurable: true,
    });
    await wrapper.setProps({ modelValue: "line1\nline2\nline3\nline4" });
    await nextTick();
    expect(textarea.style.overflowY).toBe("auto");
    expect(textarea.style.height).toBe("52px");

    // Click attach button triggers hidden input click
    const input = wrapper.get("input[type=file]").element as HTMLInputElement;
    const clickSpy = vi.spyOn(input, "click").mockImplementation(() => {});
    await wrapper.get(".vd-chat-prompt-attach").trigger("click");
    expect(clickSpy).toHaveBeenCalledOnce();

    // Empty change event does nothing
    Object.defineProperty(input, "files", { value: [], configurable: true });
    await wrapper.get("input[type=file]").trigger("change");
    expect(wrapper.emitted("attach")).toBeUndefined();

    // multiple=false picks only the first file
    const f1 = new File(["1"], "1.txt", { type: "text/plain" });
    const f2 = new File(["2"], "2.txt", { type: "text/plain" });
    Object.defineProperty(input, "files", {
      value: [f1, f2],
      configurable: true,
    });
    await wrapper.get("input[type=file]").trigger("change");
    expect(wrapper.emitted("update:files")?.[0]?.[0]).toEqual([f1]);
    expect(wrapper.emitted("attach")?.[0]?.[0]).toEqual([f1, f2]);
  });

  it("supports custom #header, #tools, and #footer slots", () => {
    const wrapper = mount(VdChatPrompt, {
      props: { modelValue: "x" },
      slots: {
        header: '<div class="custom-hdr">HDR</div>',
        tools: '<span class="custom-tools">TLS</span>',
        footer: '<span class="custom-ftr">FTR</span>',
      },
    });
    expect(wrapper.find(".custom-hdr").text()).toBe("HDR");
    expect(wrapper.find(".custom-tools").text()).toBe("TLS");
    expect(wrapper.find(".custom-ftr").text()).toBe("FTR");
  });
});
