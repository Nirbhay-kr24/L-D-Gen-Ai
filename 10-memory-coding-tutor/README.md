# Week 3 Assignment 01 — Memory-Enabled Coding Tutor

Express backend that uses a `Map`-keyed conversation history store and LangChain `ChatGoogle` to support multi-turn coding tutor conversations with per-conversation isolation and atomic turn persistence.

## Architecture & Limitations

- **Why `conversationId` partitioning is not authentication**: Any caller who knows or guesses a `conversationId` can read, append to, or delete that conversation. Real multi-user apps must bind conversations to an authenticated user/session ID on the server.
- **Why memory is lost on restart**: `ConversationMemoryStore` keeps histories in a process-local JavaScript `Map` in RAM, so restarting the Node process clears all conversations. Persistent storage (e.g., MongoDB or Redis) is required across restarts.
- **Why unbounded arrays grow indefinitely**: Appending every user/assistant message without pruning or summarization increases RAM usage and can eventually exceed the model's context window. Production apps apply sliding windows or conversation summarization.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` and optionally `GEMINI_MODEL` (defaults to `gemini-2.5-flash`).

3. Run dependency-free unit tests (`node:test`):
   ```bash
   npm test
   ```

4. Run the 3-stage memory comparison trace (stateless vs. shared array vs. `Map`):
   ```bash
   npm run demo:stages
   ```

5. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

- `POST /api/tutor/chat` — Body `{ "conversationId": "chat-1", "prompt": "..." }` -> `200 { "conversationId": "chat-1", "response": "..." }`. Returns `400` on invalid input and `502` on model failure (without modifying history).
- `DELETE /api/tutor/conversations/:id` — Clears the selected conversation from the `Map` and returns `204`.
