import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, ref, type VNode } from "vue";
import { mount, type VueWrapper } from "@vue/test-utils";
import { useSurface } from "../../src/composables/useSurface";

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  observed: Element[] = [];
  disconnected = false;
  constructor(cb: IntersectionObserverCallback) {
    this.callback = cb;
    MockIntersectionObserver.instances.push(this);
  }
  observe(el: Element): void {
    this.observed.push(el);
  }
  unobserve(): void {}
  disconnect(): void {
    this.disconnected = true;
  }
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
  emit(target: Element, isIntersecting: boolean): void {
    const entry = {
      isIntersecting,
      target,
    } as unknown as IntersectionObserverEntry;
    this.callback([entry], this as unknown as IntersectionObserver);
  }
}

let active: VueWrapper | null = null;
let frames: FrameRequestCallback[] = [];
let now = 0;
let reduceMotion = false;
let cancelled = 0;

const rect = {
  left: 0,
  top: 0,
  width: 200,
  height: 100,
  right: 200,
  bottom: 100,
  x: 0,
  y: 0,
  toJSON(): void {},
};

const mountSurface = (children: () => VNode[]): VueWrapper => {
  const Comp = defineComponent({
    setup() {
      const root = ref<HTMLElement | null>(null);
      useSurface(root);
      return () => h("div", { ref: root }, children());
    },
  });
  const wrapper = mount(Comp, { attachTo: document.body });
  active = wrapper;
  return wrapper;
};

beforeEach(() => {
  MockIntersectionObserver.instances = [];
  frames = [];
  now = 0;
  reduceMotion = false;
  cancelled = 0;
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    frames.push(cb);
    return frames.length;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    cancelled = id;
  });
  vi.stubGlobal("performance", { now: () => now });
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches(): boolean {
      return query.includes("reduce") ? reduceMotion : false;
    },
    media: query,
    addEventListener(): void {},
    removeEventListener(): void {},
    addListener(): void {},
    removeListener(): void {},
    dispatchEvent(): boolean {
      return false;
    },
    onchange: null,
  }));
});

afterEach(() => {
  if (active) {
    active.unmount();
    active = null;
  }
  vi.unstubAllGlobals();
});

describe("useSurface", () => {
  it("does nothing when reduced motion is requested", () => {
    reduceMotion = true;
    const wrapper = mountSurface(() => [
      h("div", { class: "stage", "data-surface-drift": "" }),
    ]);
    expect(MockIntersectionObserver.instances).toHaveLength(0);
    expect(frames).toHaveLength(0);
    expect(wrapper.get(".stage").element.getAttribute("style")).toBeNull();
  });

  it("drifts visible focal points on a 1:phi Lissajous curve", () => {
    const wrapper = mountSurface(() => [
      h("div", { class: "stage", "data-surface-drift": "" }),
    ]);
    const el = wrapper.get(".stage").element as HTMLElement;
    const io = MockIntersectionObserver.instances[0];
    expect(io.observed[0]).toBe(el);
    io.emit(el, true);
    now = 5000;
    frames[0](5000);

    const phiInv = 1 / 1.6180339887;
    const t = 5 * 0.45;
    const fx = 61.8 + Math.sin(t) * 5.5;
    const fy = 38.2 + Math.cos(t * phiInv) * 5.5;
    expect(el.style.getPropertyValue("--vd-surface-focal-x")).toBe(
      `${fx.toFixed(2)}%`,
    );
    expect(el.style.getPropertyValue("--vd-surface-focal-y")).toBe(
      `${fy.toFixed(2)}%`,
    );
    expect(el.style.getPropertyValue("--vd-surface-focal-x-alt")).toBe(
      `${(100 - fx).toFixed(2)}%`,
    );
    expect(el.style.getPropertyValue("--vd-surface-focal-y-alt")).toBe(
      `${(100 - fy).toFixed(2)}%`,
    );
    expect(frames.length).toBeGreaterThan(1);
  });

  it("offsets parallax by nx * 8 and ignores drift without the drift attribute", () => {
    const wrapper = mountSurface(() => [
      h("div", { class: "stage", "data-surface-parallax": "" }),
    ]);
    const el = wrapper.get(".stage").element as HTMLElement;
    el.getBoundingClientRect = () => rect as DOMRect;
    MockIntersectionObserver.instances[0].emit(el, true);
    el.dispatchEvent(
      new PointerEvent("pointermove", { clientX: 200, clientY: 50 }),
    );
    frames[0](0);
    expect(el.style.getPropertyValue("--vd-surface-focal-x")).toBe("65.80%");
    expect(el.style.getPropertyValue("--vd-surface-focal-y")).toBe("38.20%");

    el.dispatchEvent(new PointerEvent("pointerleave"));
    frames[1](0);
    expect(el.style.getPropertyValue("--vd-surface-focal-x")).toBe("61.80%");
  });

  it("resets focal points and stops when reduced motion turns on mid-loop", () => {
    const wrapper = mountSurface(() => [
      h("div", { class: "stage", "data-surface-drift": "" }),
    ]);
    const el = wrapper.get(".stage").element as HTMLElement;
    MockIntersectionObserver.instances[0].emit(el, true);
    now = 5000;
    const queued = frames.length;
    reduceMotion = true;
    frames[0](5000);
    expect(el.style.getPropertyValue("--vd-surface-focal-x")).toBe("61.8%");
    expect(el.style.getPropertyValue("--vd-surface-focal-y")).toBe("38.2%");
    expect(frames).toHaveLength(queued);
  });

  it("disconnects the observer and pointer listeners on unmount", () => {
    const wrapper = mountSurface(() => [
      h("div", { class: "stage", "data-surface-parallax": "" }),
    ]);
    const el = wrapper.get(".stage").element as HTMLElement;
    el.getBoundingClientRect = () => rect as DOMRect;
    const io = MockIntersectionObserver.instances[0];
    io.emit(el, true);
    wrapper.unmount();
    active = null;
    expect(io.disconnected).toBe(true);
    expect(cancelled).toBeGreaterThan(0);
    const before = frames.length;
    el.dispatchEvent(
      new PointerEvent("pointermove", { clientX: 200, clientY: 50 }),
    );
    expect(frames).toHaveLength(before);
  });
});
