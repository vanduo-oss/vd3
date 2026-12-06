<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  ref,
  useId,
  type ComponentPublicInstance,
} from "vue";
import VdIcon from "./VdIcon.vue";
import VdExpandTransition from "./VdExpandTransition.vue";

const TAB_ORDER = [
  { key: "html", label: "HTML" },
  { key: "shell", label: "Shell" },
  { key: "css", label: "CSS" },
  { key: "js", label: "JavaScript" },
  { key: "vue", label: "Vue" },
  { key: "json", label: "JSON" },
] as const;

type TabKey = (typeof TAB_ORDER)[number]["key"];

interface Lang {
  key: TabKey;
  label: string;
  code: string;
}

interface Props {
  code?: string;
  language?: string;
  copyable?: boolean;
  html?: string;
  css?: string;
  js?: string;
  shell?: string;
  vue?: string;
  json?: string;
  defaultOpen?: boolean;
  /** Toggle label while collapsed (default "Show Code"). */
  toggleLabel?: string;
  /** Toggle label while expanded (default "Hide Code"). */
  expandedLabel?: string;
  collapsible?: boolean;
  /** Whether unfold/collapse animations are enabled (default true). */
  animated?: boolean;
  /** Explicit duration in ms. If omitted, uses adaptive Fibonacci duration. */
  duration?: number;
  /**
   * Optional highlighter. When set, the return value is injected with
   * `v-html`. The function MUST return escaped HTML. Copy always uses
   * the raw source. In chrome mode `language` is the tab key (`html`,
   * `js`, `vue`, …), not a cbun id. In simple mode it is the `language`
   * prop.
   */
  highlight?: (code: string, language: string) => string;
}

const props = withDefaults(defineProps<Props>(), {
  code: "",
  language: "html",
  copyable: true,
  defaultOpen: false,
  toggleLabel: "Show Code",
  expandedLabel: "Hide Code",
  collapsible: true,
  animated: true,
});

const langs = computed<Lang[]>(() => {
  const list: Lang[] = [];
  for (const tab of TAB_ORDER) {
    const value = props[tab.key];
    if (value) list.push({ key: tab.key, label: tab.label, code: value });
  }
  return list;
});

const isChrome = computed(() => langs.value.length > 0);

const panes = computed(() =>
  langs.value.map((l) => ({
    ...l,
    html: props.highlight ? props.highlight(l.code, l.key) : null,
  })),
);

const simpleHtml = computed(() =>
  props.highlight ? props.highlight(props.code, props.language) : null,
);

const expanded = ref(props.defaultOpen);
const selected = ref<TabKey | null>(null);
const copied = ref(false);
const copyFailed = ref(false);
let copyResetTimer: ReturnType<typeof setTimeout> | null = null;

const copyLabel = computed(() => {
  if (copied.value) return "Copied";
  if (copyFailed.value) return "Copy failed";
  return "Copy";
});

const copyAnnouncement = computed(() => {
  if (copied.value) return "Copied to clipboard";
  if (copyFailed.value) return "Copy failed";
  return "";
});

const clearCopyTimer = (): void => {
  if (copyResetTimer !== null) {
    clearTimeout(copyResetTimer);
    copyResetTimer = null;
  }
};

onBeforeUnmount(clearCopyTimer);

const groupId = useId();
const tabId = (key: TabKey): string => `${groupId}-tab-${key}`;
const paneId = (key: TabKey): string => `${groupId}-pane-${key}`;

const active = computed({
  get(): TabKey {
    const keys = langs.value.map((l) => l.key);
    if (selected.value && keys.includes(selected.value)) return selected.value;
    return keys[0] ?? "html";
  },
  set(key: TabKey) {
    selected.value = key;
  },
});

const chromeExpanded = computed(() => !props.collapsible || expanded.value);

const activeCode = computed(
  () => langs.value.find((l) => l.key === active.value)?.code ?? props.code,
);

const tabButtons: Array<HTMLButtonElement | undefined> = [];
const setTabBtn = (
  el: Element | ComponentPublicInstance | null,
  index: number,
): void => {
  if (el instanceof HTMLElement) {
    tabButtons[index] = el as HTMLButtonElement;
  } else {
    tabButtons[index] = undefined;
  }
};

const onTabKeydown = (event: KeyboardEvent, index: number): void => {
  const count = langs.value.length;
  if (count === 0) return;
  let next: number;
  switch (event.key) {
    case "ArrowRight":
      next = (index + 1) % count;
      break;
    case "ArrowLeft":
      next = (index - 1 + count) % count;
      break;
    case "Home":
      next = 0;
      break;
    case "End":
      next = count - 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  const tab = langs.value[next];
  if (!tab) return;
  active.value = tab.key;
  tabButtons[next]?.focus();
};

const toggle = (): void => {
  expanded.value = !expanded.value;
};

const onCopy = async (code: string): Promise<void> => {
  clearCopyTimer();
  if (typeof navigator === "undefined" || !navigator.clipboard) return;
  try {
    await navigator.clipboard.writeText(code);
    copyFailed.value = false;
    copied.value = true;
    copyResetTimer = setTimeout(() => {
      copied.value = false;
      copyResetTimer = null;
    }, 1500);
  } catch {
    copied.value = false;
    copyFailed.value = true;
    copyResetTimer = setTimeout(() => {
      copyFailed.value = false;
      copyResetTimer = null;
    }, 1500);
  }
};
</script>

<template>
  <div
    v-if="isChrome"
    class="vd-code-snippet"
    v-bind="collapsible ? { 'data-collapsible': true } : {}"
    :data-expanded="chromeExpanded ? 'true' : 'false'"
    :data-animated="animated ? 'true' : 'false'"
  >
    <button
      v-if="collapsible"
      type="button"
      class="vd-code-snippet-toggle"
      :aria-expanded="expanded"
      @click="toggle"
    >
      <span class="vd-code-snippet-toggle-icon"></span>
      <span>{{ expanded ? expandedLabel : toggleLabel }}</span>
    </button>
    <VdExpandTransition
      :animated="collapsible && animated"
      :duration="duration"
    >
      <div
        v-show="chromeExpanded"
        class="vd-code-snippet-content"
        :data-visible="chromeExpanded ? 'true' : 'false'"
      >
        <div class="vd-code-snippet-header">
          <div class="vd-code-snippet-tabs" role="tablist">
            <button
              v-for="(l, index) in langs"
              :id="tabId(l.key)"
              :key="l.key"
              :ref="(el) => setTabBtn(el, index)"
              class="vd-code-snippet-tab"
              :class="{ 'is-active': active === l.key }"
              :data-lang="l.key"
              type="button"
              role="tab"
              :aria-selected="active === l.key"
              :aria-controls="paneId(l.key)"
              :tabindex="active === l.key ? 0 : -1"
              @click="active = l.key"
              @keydown="onTabKeydown($event, index)"
            >
              {{ l.label }}
            </button>
          </div>
          <button
            v-if="copyable"
            type="button"
            class="vd-code-snippet-copy"
            :class="{ 'is-copied': copied }"
            :aria-label="
              copied ? 'Copied' : copyFailed ? 'Copy failed' : 'Copy code'
            "
            :aria-invalid="copyFailed ? 'true' : undefined"
            @click="onCopy(activeCode)"
          >
            <span class="vd-code-snippet-copy-icon"></span>
            <span class="vd-code-snippet-copy-text">{{ copyLabel }}</span>
          </button>
          <span
            v-if="copyable"
            class="vd-visually-hidden"
            role="status"
            aria-live="polite"
            >{{ copyAnnouncement }}</span
          >
        </div>
        <div class="vd-code-snippet-body">
          <!-- highlight() MUST return escaped HTML; default path interpolates. -->
          <pre
            v-for="l in panes"
            :id="paneId(l.key)"
            :key="l.key"
            class="vd-code-snippet-pane"
            :class="{ 'is-active': active === l.key }"
            :data-lang="l.key"
            role="tabpanel"
            :aria-labelledby="tabId(l.key)"
            :tabindex="chromeExpanded && active === l.key ? 0 : -1"
          ><code v-if="l.html != null" v-html="l.html" /><code v-else>{{ l.code }}</code></pre>
        </div>
      </div>
    </VdExpandTransition>
  </div>
  <figure
    v-else
    class="vd-code-snippet vd-code-snippet-simple vd-code-snippet-single"
  >
    <div v-if="copyable" class="vd-code-snippet-header">
      <button
        type="button"
        class="vd-btn vd-btn-ghost vd-btn-sm vd-code-snippet-copy"
        :class="{ 'is-copied': copied }"
        :aria-label="
          copied ? 'Copied' : copyFailed ? 'Copy failed' : 'Copy code'
        "
        :aria-invalid="copyFailed ? 'true' : undefined"
        @click="onCopy(code)"
      >
        <VdIcon :name="copied ? 'check' : 'copy'" />
        <span>{{ copyLabel }}</span>
      </button>
      <span class="vd-visually-hidden" role="status" aria-live="polite">{{
        copyAnnouncement
      }}</span>
    </div>
    <pre
      :class="['vd-code-snippet-pre', `language-${language}`]"
      :data-language="language"
    ><code v-if="simpleHtml != null" v-html="simpleHtml" /><code v-else>{{ code }}</code></pre>
  </figure>
</template>
