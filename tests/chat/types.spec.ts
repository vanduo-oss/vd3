import { describe, expect, it } from "vitest";
import { chatId, chatText, createTextMessage } from "../../src/chat/types";

describe("chat types helpers", () => {
  it("chatId generates unique ids with a prefix", () => {
    const a = chatId("msg");
    const b = chatId("msg");
    expect(a).not.toBe(b);
    expect(a.startsWith("msg-")).toBe(true);
  });

  it("createTextMessage builds a text-part message", () => {
    const m = createTextMessage("user", "hi", "u1");
    expect(m).toMatchObject({
      id: "u1",
      role: "user",
      parts: [{ type: "text", text: "hi" }],
    });
    expect(typeof m.createdAt).toBe("number");
  });

  it("chatText concatenates text parts in order", () => {
    const m = createTextMessage("assistant", "Hello");
    m.parts.push({ type: "reasoning", text: "thinking" });
    m.parts.push({ type: "text", text: " world" });
    expect(chatText(m)).toBe("Hello world");
  });
});
