import { describe, expect, it, vi } from "vitest";
import { useChat } from "../../src/composables/useChat";
import type { ChatMessage } from "../../src/chat/types";

const lastAssistant = (messages: ChatMessage[]): ChatMessage =>
  messages[messages.length - 1];

const textOf = (m: ChatMessage): string =>
  m.parts
    .filter((p) => p.type === "text")
    .map((p) => (p as { text: string }).text)
    .join("");

describe("useChat lifecycle", () => {
  it("send() runs submitted → streaming → ready and streams deltas", async () => {
    const seen: string[] = [];
    const chat = useChat({
      transport: async (_messages, ctx) => {
        seen.push(chat.status.value);
        ctx.onDelta("Hello");
        ctx.onDelta(" world");
        ctx.onFinish();
      },
    });
    const done = chat.send("Hi");
    await new Promise((r) => setTimeout(r, 0));
    expect(chat.status.value).toBe("submitted");
    await done;
    expect(seen).toEqual(["streaming"]);
    expect(chat.status.value).toBe("ready");
    expect(chat.messages.value).toHaveLength(2);
    expect(chat.messages.value[0].role).toBe("user");
    expect(textOf(lastAssistant(chat.messages.value))).toBe("Hello world");
    expect(chat.error.value).toBeNull();
  });

  it("onPart appends structured parts (reasoning/tool)", async () => {
    const chat = useChat({
      transport: async (_messages, ctx) => {
        ctx.onPart({ type: "reasoning", text: "hmm", state: "streaming" });
        ctx.onDelta("answer");
        ctx.onPart({
          type: "tool",
          tool: "web_search",
          state: "output-available",
          result: { hits: 3 },
        });
      },
    });
    await chat.send("q");
    const assistant = lastAssistant(chat.messages.value);
    expect(assistant.parts.map((p) => p.type)).toEqual([
      "reasoning",
      "text",
      "tool",
    ]);
  });

  it("supports async-iterable transports", async () => {
    const chat = useChat({
      transport: async function* () {
        yield "a";
        yield "b";
        yield { type: "source", url: "https://a.dev" } as const;
      },
    });
    await chat.send("hi");
    const assistant = lastAssistant(chat.messages.value);
    expect(textOf(assistant)).toBe("ab");
    expect(assistant.parts[1]).toMatchObject({ type: "source" });
  });

  it("transport errors set status=error, error ref, and call onError", async () => {
    const onError = vi.fn();
    const chat = useChat({
      transport: async () => {
        throw new Error("boom");
      },
      onError,
    });
    await chat.send("hi");
    expect(chat.status.value).toBe("error");
    expect(chat.error.value?.message).toBe("boom");
    expect(onError).toHaveBeenCalledOnce();
    expect(lastAssistant(chat.messages.value).metadata?.error).toBe("boom");
  });

  it("stop() aborts the transport and settles to ready without error", async () => {
    let observed: boolean | undefined;
    const chat = useChat({
      transport: (_messages, ctx) =>
        new Promise<void>((_resolve, reject) => {
          ctx.signal.addEventListener("abort", () => {
            observed = ctx.signal.aborted;
            reject(new DOMException("Generation stopped.", "AbortError"));
          });
        }),
    });
    const done = chat.send("hi");
    // wait until the transport is actually running before stopping
    for (let i = 0; i < 50 && chat.status.value !== "streaming"; i += 1) {
      await new Promise((r) => setTimeout(r, 2));
    }
    expect(chat.status.value).toBe("streaming");
    chat.stop();
    await done;
    expect(observed).toBe(true);
    expect(chat.status.value).toBe("ready");
    expect(chat.error.value).toBeNull();
  });

  it("stop() settles to ready even when the transport resolves normally on abort", async () => {
    // Transports that swallow the abort signal (resolve instead of reject)
    // must still leave the chat in ready state.
    const chat = useChat({
      transport: async (_messages, ctx) => {
        await new Promise<void>((resolve) => {
          ctx.signal.addEventListener("abort", () => resolve(), { once: true });
          setTimeout(resolve, 5000);
        });
        ctx.onDelta("partial");
      },
    });
    const done = chat.send("hi");
    for (let i = 0; i < 50 && chat.status.value !== "streaming"; i += 1) {
      await new Promise((r) => setTimeout(r, 2));
    }
    expect(chat.status.value).toBe("streaming");
    chat.stop();
    await done;
    expect(chat.status.value).toBe("ready");
    expect(chat.error.value).toBeNull();
    expect(lastAssistant(chat.messages.value).parts).toHaveLength(1);
  });

  it("regenerate() drops the trailing assistant message and resends the last user turn", async () => {
    let calls = 0;
    const chat = useChat({
      transport: async (_messages, ctx) => {
        calls += 1;
        ctx.onDelta(`reply-${calls}`);
      },
    });
    await chat.send("first");
    await chat.send("second");
    expect(chat.messages.value).toHaveLength(4);
    await chat.regenerate();
    expect(calls).toBe(3);
    expect(chat.messages.value).toHaveLength(4);
    expect(textOf(chat.messages.value[1])).toBe("reply-1");
    expect(textOf(lastAssistant(chat.messages.value))).toBe("reply-3");
    expect(chat.status.value).toBe("ready");
  });

  it("send() accepts { parts } input", async () => {
    const chat = useChat({
      transport: async (_m, ctx) => ctx.onDelta("ok"),
    });
    await chat.send({
      parts: [
        { type: "text", text: "look" },
        { type: "file", name: "a.png", mediaType: "image/png" },
      ],
    });
    const user = chat.messages.value[0];
    expect(user.parts.map((p) => p.type)).toEqual(["text", "file"]);
  });

  it("queues concurrent sends instead of interleaving", async () => {
    const order: string[] = [];
    const chat = useChat({
      transport: async (messages, ctx) => {
        const last = messages[messages.length - 1];
        const text = textOf(last);
        order.push(`start:${text}`);
        await new Promise((r) => setTimeout(r, text === "one" ? 20 : 0));
        ctx.onDelta(`ack:${text}`);
        order.push(`end:${text}`);
      },
    });
    await Promise.all([chat.send("one"), chat.send("two")]);
    expect(order).toEqual(["start:one", "end:one", "start:two", "end:two"]);
    expect(chat.messages.value.map((m) => m.role)).toEqual([
      "user",
      "assistant",
      "user",
      "assistant",
    ]);
  });

  it("setMessages / clear / remove manage the list", async () => {
    const chat = useChat({ transport: async () => {} });
    chat.setMessages([
      { id: "a", role: "user", parts: [{ type: "text", text: "a" }] },
      { id: "b", role: "assistant", parts: [{ type: "text", text: "b" }] },
    ]);
    expect(chat.messages.value).toHaveLength(2);
    chat.remove("a");
    expect(chat.messages.value.map((m) => m.id)).toEqual(["b"]);
    chat.clear();
    expect(chat.messages.value).toHaveLength(0);
  });

  it("uses initialMessages", () => {
    const chat = useChat({
      transport: async () => {},
      initialMessages: [
        { id: "x", role: "user", parts: [{ type: "text", text: "hey" }] },
      ],
    });
    expect(chat.messages.value).toHaveLength(1);
    expect(chat.status.value).toBe("ready");
  });
});
