# Assignment 01 — AI Customer Support Assistant

Express backend that drafts policy-grounded customer support replies using the native Google Gemini SDK (`@google/genai`).

## Features

- Reusable `GoogleGenAI` client initialized once at startup.
- Grounded in company policies (returns, refunds, damaged products, cancellations).
- Supports `professional`, `friendly`, and `apologetic` tones.
- Request validation before model invocation (HTTP `400` on invalid input, HTTP `502` on upstream/empty AI response).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` and `GEMINI_MODEL` (for example `gemini-2.5-flash`).

3. Start the server:
   ```bash
   npm start
   ```

## API Endpoint

### `POST /support/reply`

Request body:
```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

Allowed `tone` values: `professional`, `friendly`, `apologetic`.

Success response (`200 OK`):
```json
{
  "response": "Dear Rahul, ..."
}
```

Error responses:
- `400 Bad Request`: Missing, non-string, or blank fields, invalid JSON, or unsupported `tone`.
- `502 Bad Gateway`: Upstream Gemini API failure or empty response.
