import "dotenv/config";
import { createAgent } from "langchain";
import { ChatGoogle } from "@langchain/google";
import { getUniversityInformationTool } from "../tools/universityInfoTool.js";

const geminiApiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)?.trim();
const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

const SYSTEM_PROMPT = [
  "ROLE:",
  "You are an AI University Helpdesk Assistant that answers student questions using official internal university records.",
  "",
  "AVAILABLE UNIVERSITY TOPICS:",
  "- attendance",
  "- examination",
  "- fees",
  "- library",
  "- assignments",
  "- scholarship",
  "",
  "MANDATORY TOOL & GROUNDING RULES:",
  "1. ALWAYS call the `get_university_information` tool before making any university-specific claim. Never guess or rely on prior knowledge for university policies.",
  "2. Map natural-language questions to the most relevant topic(s) above (for example, 'enter at 9 PM' -> 'library', 'when must I pay' -> 'fees').",
  "3. If a question spans multiple topics (for example, examinations and fees), call `get_university_information` for each relevant topic.",
  "4. If the tool returns a not-found result, or if the user asks about a topic not covered by university records (such as hostel Wi-Fi passwords), clearly state that the information is unavailable in university records.",
  "5. NEVER invent consequences, penalties, deadlines, or guarantees that were not returned by the tool (for example, do not invent penalties for low attendance, and do not guarantee a merit scholarship—only state eligibility if returned by the tool).",
  "6. Keep answers clear, accurate, and concise, grounded strictly in the tool output."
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
    tools: [getUniversityInformationTool],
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
 * Invokes the university helpdesk agent for a validated user prompt.
 */
export async function askHelpdesk(prompt) {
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
