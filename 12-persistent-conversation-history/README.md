# Week 3 Assignment 03 — Persistent AI Conversation History

MongoDB-backed coding tutor and history API (`Conversation` + `Message` Mongoose models) with a React UI that reopens saved conversations across browser refreshes and server restarts.

## Architecture & Limitations

- **Models & Compound Index**:
  - `Conversation`: `_id` (string `conversationId`), `title` (first prompt truncated to 100 chars via `$setOnInsert`), `createdAt`, `updatedAt`.
  - `Message`: `conversationId` (string reference), `role` (`user`/`assistant`), `content`, `timestamps`, with compound index `{ conversationId: 1, createdAt: 1, _id: 1 }` for deterministic chronological ordering.
- **Sequential writes (non-atomic)**: `saveCompletedTurn` upserts `Conversation` first and then calls `Message.insertMany(...)`. Without a MongoDB multi-document transaction, these two writes are not atomic—if `insertMany` fails after the `Conversation` upsert, the metadata document may exist without those messages.
- **Authorization & Unbounded History**: `conversationId` alone does not establish ownership or authentication; any caller with the ID can read or continue that conversation. In addition, retrieving the full message history without a token/turn window means very long conversations can grow unboundedly.

## Setup

1. Install dependencies:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. Configure `server/.env` from `server/.env.example` (`MONGO_URI`, `GEMINI_API_KEY`).

3. Run unit tests (`node:test`):
   ```bash
   cd server && npm test
   ```

4. Start backend and frontend:
   ```bash
   cd server && npm run dev
   cd ../client && npm run dev
   ```

## API Endpoints

- `POST /api/tutor/chat` — Body `{ "conversationId": "...", "prompt": "..." }` -> `200 { "conversationId": "...", "response": "..." }`. Returns `400` on invalid input, `502` on AI failure (no DB write), `500` on DB error.
- `GET /api/conversations` — Lists `[{ "id", "title", "updatedAt" }]` sorted by `updatedAt` descending (`200`).
- `GET /api/conversations/:id/messages` — Returns `{ "conversationId", "messages": [{ "role", "content" }] }` in chronological order (`200`), or `404` if not found.
