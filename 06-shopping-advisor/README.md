# Assignment 06 — AI Shopping Advisor and Market Comparison Agent

Express backend that uses LangChain's `createAgent()` with `ChatGoogle`, three required custom Zod-validated store tools (+1 bonus bundle tool), and `TavilySearch` for external price/spec comparisons.

## Features

- Deterministic store catalogue logic in `src/services/catalogService.js` (prices in INR, inclusive `maxPrice`, safe `ram` GB parsing, stock metadata).
- Custom tools in `src/tools/shoppingTools.js`:
  - `search_product`: Look up a product by name.
  - `filter_products`: Filter by `category`, optional inclusive `maxPrice`, and optional `minRamGB` (includes stock status).
  - `check_stock`: Check stock availability for a product.
  - `calculate_bundle_cost` (Bonus): Compute combined cost of multiple products + quantities and check against a budget.
- External research via `TavilySearch` used only for online comparisons/market research, keeping store prices/stock separate from external listings and returning retrieved source URLs.
- Logs tool calls and tool results to the terminal while returning only the final AI text response.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY`, `TAVILY_API_KEY`, and optionally `GEMINI_MODEL` (defaults to `gemini-2.5-flash`).

3. Run isolated catalog and tool tests:
   ```bash
   npm run test:shopping
   ```

4. Start the server:
   ```bash
   npm start
   ```

## API Endpoint

### `POST /shopping/chat`

Request body:
```json
{
  "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"
}
```

Success response (`200 OK`):
```json
{
  "response": "..."
}
```
