import type { InjectionKey, Ref } from "vue";

/**
 * Provided by `VdChatPalette` when `compact` is set; injected by
 * `VdChatMessages` / `VdChatMessage` to render the compact bubble style.
 */
export const CHAT_COMPACT_KEY: InjectionKey<Ref<boolean>> =
  Symbol("vd-chat-compact");
