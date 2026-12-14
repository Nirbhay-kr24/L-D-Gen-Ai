import "dotenv/config";
import { createAgent } from "langchain";
import { ChatGoogle } from "@langchain/google";
import { expenseTools } from "../tools/expenseTools.js";

const geminiApiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)?.trim();
const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

const SYSTEM_PROMPT = [
  "ROLE:",
  "You are an AI Smart Expense Assistant helping a user understand their monthly spending (in INR), remaining budget, and practical ways to reduce expenses.",
  "",
  "MANDATORY TOOL & GROUNDING RULES:",
  "1. ALWAYS use the provided expense tools to retrieve verified financial figures before making any numerical or category claim. NEVER perform your own arithmetic or guess totals.",
  "2. If a question spans multiple concerns (for example, highest spending category AND remaining budget), call all relevant tools.",
  "3. When evaluating whether the user can afford a proposed additional purchase, call `get_budget_status` with `proposedAmount` so the exact projected balance or overage is computed deterministically.",
  "4. If `get_category_expenses` reports that no expenses were found for a category (for example, 'rent'), state clearly that there are no recorded expenses for that category.",
  "5. When giving budgeting or cost-reduction suggestions, clearly distinguish verified tool figures from discretionary advice, and ground suggestions in the actual spending breakdown (e.g., highest discretionary categories).",
  "6. Only call `add_expense` if the user explicitly asks to record/add a new expense. If `add_expense` returns `authorized: false`, explain clearly that explicit user authorization (`authorizeExpenseWrite: true`) is required before modifying in-memory expenses. If `add_expense` succeeds, mention that the change is in-memory and resets on server restart.",
  "7. Keep responses clear, concise, and in natural language using INR."
].join("\n");

let cachedAgent = null;

function getAgent() {
  if (cachedAgent) {
    return cachedAgent;
  }

  if (!geminiApiKey) {
    throw new Error("Missing GEMINI_API_KEY (or GOOGLE_API_KEY) environment variable.");
  }

  const model = new ChatGoogle({
    model: modelName,
    apiKey: geminiApiKey,
    temperature: 0.1
  });

  cachedAgent = createAgent({
    model,
    tools: expenseTools,
    systemPrompt: SYSTEM_PROMPT
  });

  return cachedAgent;
}

/**
 * Logs tool calls and tool results from the agent message trace to the terminal.
 */
function logToolExecutionTrace(messages) {
  for (const msg of messages) {
    const toolCalls = msg?.tool_calls;
    if (Array.isArray(toolCalls) && toolCalls.length > 0) {
      for (const call of toolCalls) {
        console.log(`[Agent Tool Call] ${call.name} args=${JSON.stringify(call.args)}`);
      }
    }

    const msgType = typeof msg?.getType === "function" ? msg.getType() : msg?.role;
    if (msgType === "tool") {
      const preview =
        typeof msg.content === "string"
          ? msg.content.slice(0, 200).replace(/\s+/g, " ")
          : "[non-string tool output]";
      console.log(`[Agent Tool Result] ${msg.name || "tool"}: ${preview}`);
    }
  }
}

/**
 * Extracts only the final AI text message from the agent state, excluding intermediate tool messages.
 */
function extractFinalResponseText(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return "";
  }

  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i];
    const msgType = typeof msg?.getType === "function" ? msg.getType() : msg?.role;
    if (msgType !== "ai" && msgType !== "assistant") {
      continue;
    }

    if (typeof msg.content === "string" && msg.content.trim().length > 0) {
      return msg.content.trim();
    }

    if (Array.isArray(msg.content)) {
      const text = msg.content
        .map((part) => (typeof part === "string" ? part : part?.text || ""))
        .join("")
        .trim();
      if (text.length > 0) {
        return text;
      }
    }

    if (typeof msg.text === "string" && msg.text.trim().length > 0) {
      return msg.text.trim();
    }
  }

  return "";
}

/**
 * Invokes the smart expense agent for a validated user prompt.
 */
export async function askExpenseAssistant(prompt) {
  const agent = getAgent();
  const result = await agent.invoke({
    messages: [{ role: "user", content: prompt }]
  });

  const messages = result?.messages || [];
  logToolExecutionTrace(messages);

  const finalText = extractFinalResponseText(messages);
  if (!finalText) {
    throw new Error("Agent returned an empty final response.");
  }

  return finalText;
}
