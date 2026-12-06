<script setup lang="ts">
import { ref } from "vue";
import {
  VdChat,
  VdChatMessages,
  VdChatPrompt,
  chatText,
  useChat,
  type ChatMessage,
} from "@vanduo-oss/vd3";
import "@vanduo-oss/vd3/css";

const draft = ref("");

// Mock streaming transport — swap for fetch/SSE, WebSocket, or an on-device
// engine. Stream words with a small delay to see the streaming UI.
const chat = useChat({
  transport: async (messages: ChatMessage[], ctx) => {
    const text = chatText(messages[messages.length - 1]);
    const reply = `You said: **${text}** — here is a mock streamed reply.`;
    for (const word of reply.split(" ")) {
      if (ctx.signal.aborted) return;
      ctx.onDelta(word + " ");
      await new Promise((r) => setTimeout(r, 40));
    }
  },
});

const onSubmit = ({ text }: { text: string }) => void chat.send(text);
</script>

<template>
  <VdChat style="height: 480px; max-width: 640px">
    <template #header>AI Chat recipe</template>
    <VdChatMessages
      :messages="chat.messages.value"
      :status="chat.status.value"
      :assistant="{ avatar: { icon: 'bot' } }"
      :user="{ avatar: { icon: 'user' } }"
    />
    <template #prompt>
      <VdChatPrompt
        v-model="draft"
        :status="chat.status.value"
        placeholder="Ask anything…"
        @submit="onSubmit"
        @stop="chat.stop()"
        @reload="chat.regenerate()"
      />
    </template>
  </VdChat>
</template>
