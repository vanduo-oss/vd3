import { ref, type Ref } from "vue";
import {
  chatId,
  createTextMessage,
  type ChatMessage,
  type ChatPart,
  type ChatStatus,
  type ChatTransport,
  type ChatTransportContext,
} from "../chat/types";

export interface UseChatOptions {
  /**
   * Transport-agnostic reply generator — any async function (fetch/SSE,
   * WebSocket, on-device engine, local demo engine) or async iterable of
   * text deltas / parts. Receives the messages up to and including the new
   * user message.
   */
  transport: ChatTransport;
  initialMessages?: ChatMessage[];
  idFactory?: () => string;
  onError?: (error: unknown) => void;
  onFinish?: (message: ChatMessage) => void;
}

export interface UseChatReturn {
  messages: Ref<ChatMessage[]>;
  status: Ref<ChatStatus>;
  error: Ref<Error | null>;
  /** Queue a user turn. Resolves when that turn's reply completed/failed. */
  send: (input: string | { parts: ChatPart[] }) => Promise<void>;
  /** Abort the in-flight reply (status settles to "ready"). */
  stop: () => void;
  /** Resend the last user turn (drops trailing assistant messages). */
  regenerate: () => Promise<void>;
  setMessages: (messages: ChatMessage[]) => void;
  clear: () => void;
  remove: (id: string) => void;
}

const isAbort = (err: unknown): boolean =>
  (err instanceof DOMException && err.name === "AbortError") ||
  (err instanceof Error && err.name === "AbortError");

/**
 * Headless, transport-agnostic chat state machine. UI-agnostic — pair with
 * `VdChatMessages` / `VdChatPrompt` or any custom chrome. The transport and
 * abort controller live in plain closure variables (never in reactive state)
 * so engine handles are not proxied.
 */
export function useChat(options: UseChatOptions): UseChatReturn {
  const messages = ref<ChatMessage[]>([...(options.initialMessages ?? [])]);
  const status = ref<ChatStatus>("ready");
  const error = ref<Error | null>(null);

  let controller: AbortController | null = null;
  let pendingAbort = false;
  let chain: Promise<void> = Promise.resolve();

  const newAssistantMessage = (): ChatMessage => ({
    id: options.idFactory?.() ?? chatId(),
    role: "assistant",
    parts: [],
    createdAt: Date.now(),
  });

  const appendDelta = (assistant: ChatMessage, text: string): void => {
    const last = assistant.parts[assistant.parts.length - 1];
    if (last && last.type === "text") last.text += text;
    else assistant.parts.push({ type: "text", text });
  };

  const runTransport = async (assistant: ChatMessage): Promise<void> => {
    controller = new AbortController();
    if (pendingAbort) {
      controller.abort();
      pendingAbort = false;
    }
    const history = messages.value.filter((m) => m.id !== assistant.id);
    const ctx: ChatTransportContext = {
      signal: controller.signal,
      onDelta: (text) => appendDelta(assistant, text),
      onPart: (part) => assistant.parts.push(part),
      onFinish: () => {},
    };
    try {
      const result = options.transport(history, ctx);
      if (
        result &&
        typeof (result as AsyncIterable<unknown>)[Symbol.asyncIterator] ===
          "function"
      ) {
        for await (const chunk of result as AsyncIterable<string | ChatPart>) {
          if (ctx.signal.aborted) break;
          if (typeof chunk === "string") ctx.onDelta(chunk);
          else ctx.onPart(chunk);
        }
      } else if (
        result &&
        typeof (result as Promise<void>).then === "function"
      ) {
        await result;
      }
      if (ctx.signal.aborted) {
        status.value = "ready";
        return;
      }
      status.value = "ready";
      options.onFinish?.(assistant);
    } catch (err) {
      if (isAbort(err) || ctx.signal.aborted) {
        status.value = "ready";
        return;
      }
      const e = err instanceof Error ? err : new Error(String(err));
      error.value = e;
      status.value = "error";
      assistant.metadata = { ...assistant.metadata, error: e.message };
      options.onError?.(e);
    } finally {
      controller = null;
    }
  };

  const doSend = async (
    input: string | { parts: ChatPart[] },
  ): Promise<void> => {
    pendingAbort = false;
    const userMessage: ChatMessage =
      typeof input === "string"
        ? createTextMessage("user", input, options.idFactory?.() ?? chatId())
        : {
            id: options.idFactory?.() ?? chatId(),
            role: "user",
            parts: input.parts,
            createdAt: Date.now(),
          };
    messages.value.push(userMessage);
    messages.value.push(newAssistantMessage());
    // Stream through the reactive proxy (not the raw object) so part
    // mutations trigger component re-renders.
    const assistant = messages.value[messages.value.length - 1];
    status.value = "submitted";
    // Let the submitted state paint before the transport starts streaming.
    await new Promise((resolve) => setTimeout(resolve, 0));
    status.value = "streaming";
    await runTransport(assistant);
  };

  const send = (input: string | { parts: ChatPart[] }): Promise<void> => {
    const run = chain.then(() => doSend(input));
    chain = run.catch(() => {});
    return run;
  };

  const stop = (): void => {
    if (controller) {
      pendingAbort = false;
      controller.abort();
    } else if (status.value === "submitted") {
      pendingAbort = true;
    }
  };

  const regenerate = (): Promise<void> => {
    if (status.value === "submitted" || status.value === "streaming")
      return chain;
    let lastUserIdx = -1;
    for (let i = messages.value.length - 1; i >= 0; i -= 1) {
      if (messages.value[i].role === "user") {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx === -1) return Promise.resolve();
    messages.value = messages.value.slice(0, lastUserIdx + 1);
    const userMessage = messages.value[messages.value.length - 1];
    const run = chain.then(async () => {
      pendingAbort = false;
      messages.value.push(newAssistantMessage());
      const assistant = messages.value[messages.value.length - 1];
      status.value = "submitted";
      await new Promise((resolve) => setTimeout(resolve, 0));
      status.value = "streaming";
      await runTransport(assistant);
    });
    chain = run.catch(() => {});
    void userMessage;
    return run;
  };

  const setMessages = (next: ChatMessage[]): void => {
    messages.value = [...next];
  };
  const clear = (): void => {
    messages.value = [];
    error.value = null;
    if (status.value === "error") status.value = "ready";
  };
  const remove = (id: string): void => {
    messages.value = messages.value.filter((m) => m.id !== id);
  };

  return {
    messages,
    status,
    error,
    send,
    stop,
    regenerate,
    setMessages,
    clear,
    remove,
  };
}
