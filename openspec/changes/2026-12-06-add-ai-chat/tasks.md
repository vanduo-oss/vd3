# Tasks: AI Chat family for vd3 v2.0.0

- [ ] 1. `src/chat/types.ts` — ChatRole/ChatStatus/ChatPart/ChatMessage, ChatTransport, helpers (`chatText`, `createTextMessage`, id gen)
- [ ] 2. `src/chat/markdown.ts` — `renderMarkdown` (escape-first, safe links, fences via `highlightCode`) + XSS/partial-input specs in `tests/chat/markdown.spec.ts`
- [ ] 3. `src/chat/window.ts` — pure clamp/resize geometry + specs in `tests/chat/window.spec.ts`
- [ ] 4. `src/composables/useChat.ts` + `tests/composables/use-chat.spec.ts` (send/stream/stop/error/regenerate lifecycle)
- [ ] 5. `src/composables/useChatWindow.ts` + `tests/composables/use-chat-window.spec.ts` (pointer + keyboard, clamped)
- [ ] 6. Components: `VdMarkdown`, `VdChat`, `VdChatMessages`, `VdChatMessage`, `VdChatPrompt`, `VdChatPromptSubmit`, `VdChatTyping`, `VdChatShimmer`, `VdChatReasoning`, `VdChatTool`, `VdChatAttachment`, `VdChatPalette`
- [ ] 7. `css/components/chat.css` + register in `css/vd3.css` (motion tokens only; reduced-motion safe)
- [ ] 8. Root exports in `src/index.ts` (12 components, 2 composables, types, `renderMarkdown`, window helpers)
- [ ] 9. One mount spec per exported SFC under `tests/components/`
- [ ] 10. Gates: `pnpm build` (incl. `check:classes`, `check:motion`), `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm stylelint`, `pnpm test:size`, `pnpm test:specs`
- [ ] 11. Skills: `pnpm skills:generate`, hand-write usage/gotchas for all new skill files, update `SKILL.md` index (85 components / 47 composables), add `ai-chat` recipe (`recipes/ai-chat.vue` + `skills/recipes/ai-chat.md`), `pnpm test:skills`
- [ ] 12. Docs (vd3-docs dev-v200): `/components/chat` page with animated self-playing Eliza demo (docs-only engine module), `/interactive/chat` entry, `nav.ts` entries, changelog entries (`vd3/CHANGELOG.md` + docs `changelog.vue` v2.0.0 card); stage local vd3 (`local-vd3.mjs`), `sync:shell`, docs build + `search:refresh` + `test:content` + `test:markdown` + vitest + new Playwright e2e/a11y spec for the chat demo
- [ ] 13. Close-out: archive change into `openspec/changes/archive/`, reconcile `openspec/specs/` (components + composables), `pnpm test:specs`, update `V2_PROGRESS_TRACKER.md`, final full QA sweep
