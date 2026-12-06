import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import VdMarkdown from "../../src/components/VdMarkdown.vue";

describe("VdMarkdown", () => {
  it("renders .vd-markdown with rendered markdown", () => {
    const wrapper = mount(VdMarkdown, { props: { source: "# Hi" } });
    const root = wrapper.get(".vd-markdown");
    expect(root.element.tagName).toBe("DIV");
    expect(root.html()).toContain("<h1>Hi</h1>");
  });

  it("escapes raw HTML from the source", () => {
    const wrapper = mount(VdMarkdown, {
      props: { source: "<script>alert(1)</script>" },
    });
    expect(wrapper.get(".vd-markdown").html()).not.toContain("<script>");
  });

  it("honors breaks=false", () => {
    const wrapper = mount(VdMarkdown, {
      props: { source: "a\nb", breaks: false },
    });
    expect(wrapper.get(".vd-markdown").html()).not.toContain("<br>");
  });

  it("re-renders when source changes", async () => {
    const wrapper = mount(VdMarkdown, { props: { source: "one" } });
    await wrapper.setProps({ source: "**two**" });
    expect(wrapper.get(".vd-markdown").html()).toContain(
      "<strong>two</strong>",
    );
  });
});
