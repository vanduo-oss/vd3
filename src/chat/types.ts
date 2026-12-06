/**
 * vd3 chat data model — structurally aligned with the Vercel AI SDK UI message
 * shape (`UIMessage` with typed `parts`, `status` enum) so chat data produced
 * by AI-SDK-shaped backends drops in directly, while staying 100% first-party
 * (no SDK import).
 */

export type ChatRole = "system" | "user" | "assistant";

/** Mirrors the AI SDK `useChat` status enum. */
export type ChatStatus = "ready" | "submitted" | "streaming" | "error";

export interface ChatTextPart {
  type: "text";
  text: string;
}

export interface ChatReasoningPart {
  type: "reasoning";
  text: string;
  state?: "streaming" | "done";
}

export type ChatToolState =
  | "input-streaming"
  | "input-available"
  | "output-available"
  | "output-error";

export interface ChatToolPart {
  type: "tool";
  tool: string;
  state: ChatToolState;
  args?: Record<string, unknown>;
  result?: unknown;
  error?: string;
}

export interface ChatFilePart {
  type: "file";
  name: string;
  mediaType?: string;
  url?: string;
  /** Upload progress 0..1; omitted means complete. */
  progress?: number;
}

export interface ChatSourcePart {
  type: "source";
  url: string;
  title?: string;
}

export type ChatPart =
  | ChatTextPart
  | ChatReasoningPart
  | ChatToolPart
  | ChatFilePart
  | ChatSourcePart;

export interface ChatMessage {
  id: string;
  role: ChatRole;
  parts: ChatPart[];
  createdAt?: number;
  metadata?: Record<string, unknown>;
}

/** Context handed to a {@link ChatTransport} while a reply is generated. */
export interface ChatTransportContext {
  /** Aborts when the caller stops the reply (see `useChat().stop()`). */
  signal: AbortSignal;
  /** Append streamed text to the assistant message (creates a text part). */
  onDelta: (text: string) => void;
  /** Append a structured part (reasoning, tool, source, …) to the message. */
  onPart: (part: ChatPart) => void;
  /** Mark the reply complete (optional — returning also completes it). */
  onFinish: () => void;
}

/**
 * Transport-agnostic reply generator. Receives the full message list (the new
 * user message included, no assistant placeholder) and streams the reply via
 * `ctx`. May be an async function, a sync function, or return an async
 * iterable of text deltas / parts.
 */
export type ChatTransport = (
  messages: ChatMessage[],
  ctx: ChatTransportContext,
) => void | Promise<void> | AsyncIterable<string | ChatPart>;

let chatIdCounter = 0;

/** Deterministic-ish unique id for chat messages (caller may override). */
export function chatId(prefix = "msg"): string {
  chatIdCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${chatIdCounter}`;
}

/** Convenience constructor for a plain-text message. */
export function createTextMessage(
  role: ChatRole,
  text: string,
  id?: string,
): ChatMessage {
  return {
    id: id ?? chatId(),
    role,
    parts: [{ type: "text", text }],
    createdAt: Date.now(),
  };
}

/** Concatenated text of all `text` parts (what "copy message" should copy). */
export function chatText(message: ChatMessage): string {
  let out = "";
  for (const part of message.parts) {
    if (part.type === "text") out += part.text;
  }
  return out;
}
