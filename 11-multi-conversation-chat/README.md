# Week 3 Assignment 02 — Multi-Conversation AI Chat UI

React multi-conversation chat interface backed by the Map-based `/api/tutor/chat` and `DELETE /api/tutor/conversations/:id` Express API.

## UI State vs. Server RAM vs. Model Input

- **UI state (React)**: Holds `chatsById` (each chat's `id`, local `title`, and displayed `messages`) and `activeChatId` in browser memory. Refreshing the page resets React state.
- **Server RAM (`Map`)**: Holds `Map<conversationId, Array<{ role, content }>>` in Node process memory. Clearing local UI only (`Clear Local`) removes the chat from React without clearing the server `Map`, whereas `Delete Local & Server` calls `DELETE /api/tutor/conversations/:id` to clear both.
- **Model input**: On each `POST /api/tutor/chat`, the server assembles `[system, ...historyForThatConversationId, currentPrompt]` and sends only that isolated transcript to LangChain `ChatGoogle`.

## Setup

1. Install dependencies:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. Configure `server/.env` from `server/.env.example` with `GEMINI_API_KEY`.

3. Run client state unit tests (`node:test`):
   ```bash
   cd client && node --test tests/chatState.test.js
   ```

4. Start backend and frontend:
   ```bash
   cd server && npm run dev
   cd ../client && npm run dev
   ```
