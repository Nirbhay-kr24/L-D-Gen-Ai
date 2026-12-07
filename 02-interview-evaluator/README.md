# Assignment 02 — AI Interview Feedback System

Express backend that evaluates technical interview answers using LangChain (`@langchain/google` `ChatGoogle` with `llm.invoke()`).

## Features

- Single reusable `ChatGoogle` client initialized once at startup.
- Rubric-based evaluation producing score (`0-10`), verdict, strengths, missing concepts, improved answer, and one follow-up question.
- Treats candidate answers strictly as untrusted data (resistant to instruction-injection attempts).
- Supports optional `referenceAnswer` (bonus) kept distinct from the candidate answer.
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

### `POST /interview/evaluate`

Request body:
```json
{
  "topic": "JavaScript",
  "difficulty": "beginner",
  "question": "What is a closure in JavaScript?",
  "candidateAnswer": "A closure is when a function is inside another function."
}
```

Optional bonus field:
- `referenceAnswer` (non-empty string)

Success response (`200 OK`):
```json
{
  "response": "Score: 4/10\nVerdict: Partially correct\nStrengths: ...\nMissing concepts: ...\nImproved answer: ...\nFollow-up: ..."
}
```

Error responses:
- `400 Bad Request`: Missing, non-string, or blank required fields, invalid optional `referenceAnswer`, or malformed JSON.
- `502 Bad Gateway`: Upstream AI service failure or empty model response.
