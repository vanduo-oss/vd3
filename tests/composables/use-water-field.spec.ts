import { describe, expect, it } from "vitest";
import { defineComponent, ref } from "vue";
import { mount } from "@vue/test-utils";
import { useWaterField } from "../../src/composables/useWaterField";

const Host = defineComponent({
  setup() {
    const root = ref<HTMLElement | null>(null);
    useWaterField(root);
    return { root };
  },
  template: `
    <div ref="root">
      <div class="vd-water-field vd-water-field-active"></div>
    </div>
  `,
});

describe("useWaterField", () => {
  it("creates .vd-water-field-canvas inside host and cleans up cleanly without WebGL", () => {
    const wrapper = mount(Host);
    expect(wrapper.find("canvas.vd-water-field-canvas").exists()).toBe(true);
    wrapper.unmount();
  });
});
