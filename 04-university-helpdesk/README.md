# Assignment 04 — AI University Helpdesk Agent

Express backend that uses LangChain's `createAgent()` with `ChatGoogle` and a custom Zod-validated tool (`get_university_information`) to answer student policy questions strictly from internal university data.

## Features

- Normalizes and looks up internal university policy data (`attendance`, `examination`, `fees`, `library`, `assignments`, `scholarship`) without hardcoding policies in the system prompt.
- Exposes `get_university_information` via LangChain's `tool()` helper and a Zod schema (`z.object({ topic: z.string()... })`).
- Logs tool executions and intermediate agent tool traces to the terminal while returning only the final AI response text to clients.
- Handles natural-language paraphrases, multi-topic queries, and unavailable information without inventing policies.
- Validates incoming requests (HTTP `400` on invalid/missing `prompt` or malformed JSON, HTTP `502` on upstream/agent failure).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` and optionally `GEMINI_MODEL` (defaults to `gemini-2.5-flash`).

3. Run standalone lookup and tool validation tests:
   ```bash
   npm run test:lookup
   ```

4. Start the server:
   ```bash
   npm start
   ```

## API Endpoint

### `POST /helpdesk/chat`

Request body:
```json
{
  "prompt": "What happens if my attendance is 70%?"
}
```

Success response (`200 OK`):
```json
{
  "response": "..."
}
```

Error responses:
- `400 Bad Request`: Missing/blank `prompt`, non-object payload, or malformed JSON.
- `502 Bad Gateway`: Upstream AI failure or empty agent response.
