# Assignment 03 — AI Career Research Assistant

Express backend that uses LangChain's `createAgent()` with `ChatGoogle` and `TavilySearch` to research current job requirements, compare them against a student's skills, and generate a practical learning roadmap.

## Features

- Reusable `ChatGoogle` model, `TavilySearch` tool, and `createAgent()` runtime initialized once at startup.
- Grounds market requirements and source URLs in live Tavily search results.
- Supports empty `currentSkills` arrays for beginners and optional `weeksAvailable` (bonus) to adapt the roadmap duration.
- Logs agent tool calls and tool results in the terminal while returning only the final AI message text in `response`.
- Request validation before agent invocation (HTTP `400` on invalid input, HTTP `502` on upstream/empty response).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY`, `GEMINI_MODEL` (for example `gemini-2.5-flash`), and `TAVILY_API_KEY`.

3. Start the server:
   ```bash
   npm start
   ```

## API Endpoint

### `POST /career/analyze`

Request body:
```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

Optional bonus field:
- `weeksAvailable` (integer between `1` and `52`, defaults to `4`)

Success response (`200 OK`):
```json
{
  "response": "..."
}
```

Error responses:
- `400 Bad Request`: Missing/blank `targetRole`, `experienceLevel`, or `location`, invalid `currentSkills`, invalid `weeksAvailable`, or malformed JSON.
- `502 Bad Gateway`: Upstream AI/search failure or empty agent response.
