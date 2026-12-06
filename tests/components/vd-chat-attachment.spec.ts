import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdChatAttachment from "../../src/components/VdChatAttachment.vue";

describe("VdChatAttachment", () => {
  it("renders a chip with the file name and a remove button", async () => {
    const wrapper = mount(VdChatAttachment, {
      props: {
        file: { type: "file", name: "notes.txt", mediaType: "text/plain" },
      },
    });
    const chip = wrapper.get(".vd-chat-attachment");
    expect(chip.text()).toContain("notes.txt");
    const remove = wrapper.get(".vd-chat-attachment-remove");
    expect(remove.attributes("aria-label")).toBe("Remove attachment");
    await remove.trigger("click");
    expect(wrapper.emitted("remove")).toHaveLength(1);
  });

  it("accepts flat props instead of a file part", () => {
    const wrapper = mount(VdChatAttachment, {
      props: { name: "a.png", mediaType: "image/png" },
    });
    expect(wrapper.get(".vd-chat-attachment").text()).toContain("a.png");
    expect(wrapper.find(".vd-chat-attachment-icon").exists()).toBe(true);
  });

  it("shows a progressbar while uploading", () => {
    const wrapper = mount(VdChatAttachment, {
      props: {
        name: "big.bin",
        mediaType: "application/octet-stream",
        progress: 0.4,
      },
    });
    const bar = wrapper.get(".vd-chat-attachment-progress");
    expect(bar.attributes("role")).toBe("progressbar");
    expect(bar.attributes("aria-valuenow")).toBe("40");
    expect(
      wrapper.get(".vd-chat-attachment-progress-bar").attributes("style"),
    ).toContain("40%");
  });

  it("hides the remove button when removable=false", () => {
    const wrapper = mount(VdChatAttachment, {
      props: { name: "x.txt", removable: false },
    });
    expect(wrapper.find(".vd-chat-attachment-remove").exists()).toBe(false);
  });

  it("renders an image thumbnail when url + image mediaType", () => {
    const wrapper = mount(VdChatAttachment, {
      props: { name: "pic.png", mediaType: "image/png", url: "blob:x" },
    });
    const img = wrapper.get("img.vd-chat-attachment-thumb");
    expect(img.attributes("src")).toBe("blob:x");
  });
});
