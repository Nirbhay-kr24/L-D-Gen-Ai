# Assignment 05 — AI Smart Expense Assistant

Express backend that uses LangChain's `createAgent()` with `ChatGoogle` and deterministic Zod-validated expense tools to answer spending questions, calculate remaining budget, and provide grounded cost-saving suggestions in INR.

## Features

- Deterministic JavaScript calculations in `src/services/expenseService.js` (no LLM arithmetic).
- Four required custom tools plus a bonus authorized write tool:
  - `get_total_expenses`: Total expenditure in INR.
  - `get_category_expenses`: Total expenditure for a given category (or not-found result).
  - `get_expense_breakdown`: Spending grouped by category, sorted descending, with highest category.
  - `get_budget_status`: Monthly budget, total spent, remaining balance, and optional `proposedAmount` overage calculation.
  - `add_expense` (Bonus): Adds an expense to in-memory data only when `amount` is positive/finite and `authorizeExpenseWrite: true` is explicitly set on the request. Changes reset on server restart.
- Logs tool calls and tool results to the terminal while returning only the final AI response text.
- Request validation (`400` on invalid input/JSON, `502` on upstream failure).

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

3. Run isolated calculation and tool tests:
   ```bash
   npm run test:expenses
   ```

4. Start the server:
   ```bash
   npm start
   ```

## API Endpoint

### `POST /expenses/chat`

Request body:
```json
{
  "prompt": "Where am I spending the most money and how much budget is left?"
}
```

Optional bonus field for `add_expense`:
- `authorizeExpenseWrite` (boolean, defaults to `false`). Must be `true` to authorize adding an expense to in-memory data.

Success response (`200 OK`):
```json
{
  "response": "..."
}
```
