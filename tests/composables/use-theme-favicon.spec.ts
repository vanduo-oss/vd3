import { afterEach, describe, expect, it, vi } from "vitest";
import { defineComponent, nextTick } from "vue";
import { mount } from "@vue/test-utils";
import {
  DEFAULT_FAVICON_PALETTE,
  buildDefaultThemeFaviconSvg,
  installThemeFavicon,
  sanitizeFaviconColor,
  useThemeFavicon,
} from "../../src/composables/useThemeFavicon";

describe("useThemeFavicon", () => {
  afterEach(() => {
    document.head
      .querySelectorAll('link[rel="icon"]')
      .forEach((l) => l.remove());
    document.documentElement.removeAttribute("data-primary");
  });

  it("sanitizes CSS colors and blocks injected SVG/script payloads", () => {
    expect(sanitizeFaviconColor("#dc143c")).toBe("#dc143c");
    expect(sanitizeFaviconColor("rgb(220, 20, 60)")).toBe("rgb(220, 20, 60)");
    expect(sanitizeFaviconColor("color(srgb 0.8 0.1 0.2)")).toBe(
      "color(srgb 0.8 0.1 0.2)",
    );
    expect(sanitizeFaviconColor('rgb(1,2,3)"><script>alert(1)</script>')).toBe(
      "",
    );

    const svg = buildDefaultThemeFaviconSvg({
      ...DEFAULT_FAVICON_PALETTE,
      mid: '"><script>evil()</script>',
    });
    expect(svg).not.toContain("<script");
    expect(svg).toContain(DEFAULT_FAVICON_PALETTE.mid);
  });

  it("updates <link rel='icon'> on mount and restores href when restoreOnUnmount is true", async () => {
    const link = document.createElement("link");
    link.setAttribute("rel", "icon");
    link.setAttribute("href", "/static-favicon.svg");
    document.head.appendChild(link);

    const stop = installThemeFavicon({
      restoreOnUnmount: true,
      renderSvg: ({ mid }) =>
        `<svg xmlns="http://www.w3.org/2000/svg"><circle fill="${mid}"/></svg>`,
    });

    expect(link.getAttribute("href")).toMatch(
      /^data:image\/svg\+xml;charset=utf-8,/,
    );

    document.documentElement.setAttribute("data-primary", "crimson");
    await nextTick();
    expect(link.getAttribute("href")).toMatch(
      /^data:image\/svg\+xml;charset=utf-8,/,
    );

    stop();
    expect(link.getAttribute("href")).toBe("/static-favicon.svg");
  });

  it("attaches and cleans up automatically inside a Vue component", async () => {
    const Host = defineComponent({
      setup() {
        useThemeFavicon();
        return () => null;
      },
    });
    const wrapper = mount(Host);
    await nextTick();
    const link = document.head.querySelector('link[rel="icon"]');
    expect(link).not.toBeNull();
    expect(link?.getAttribute("href")).toMatch(/^data:image\/svg\+xml/);
    wrapper.unmount();
  });

  it("resyncs the icon when the color-scheme media query changes", () => {
    const listeners: Array<() => void> = [];
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({
        matches: false,
        media: "(prefers-color-scheme: dark)",
        addEventListener: (_type: string, cb: () => void) => {
          listeners.push(cb);
        },
        removeEventListener: (_type: string, cb: () => void) => {
          const index = listeners.indexOf(cb);
          if (index >= 0) listeners.splice(index, 1);
        },
      }),
    );

    const stop = installThemeFavicon();
    const link = document.head.querySelector('link[rel="icon"]');
    expect(listeners).toHaveLength(1);
    document.documentElement.setAttribute("data-primary", "gold");
    listeners[0]?.();
    expect(link?.getAttribute("href")).toMatch(/^data:image\/svg\+xml/);
    stop();
    expect(listeners).toHaveLength(0);
    vi.unstubAllGlobals();
  });
});
