import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

let cachedModel = null;

function getModel() {
  if (cachedModel) {
    return cachedModel;
  }

  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)?.trim();
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY (or GOOGLE_API_KEY) environment variable.");
  }

  const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  cachedModel = new ChatGoogle({
    model: modelName,
    apiKey,
    temperature: 0.2,
    maxOutputTokens: 4096
  });

  return cachedModel;
}

function extractResponseText(result) {
  if (typeof result?.text === "string" && result.text.trim().length > 0) {
    return result.text.trim();
  }
  if (typeof result?.content === "string" && result.content.trim().length > 0) {
    return result.content.trim();
  }
  if (Array.isArray(result?.content)) {
    const joined = result.content
      .map((part) => (typeof part === "string" ? part : part?.text || ""))
      .join("")
      .trim();
    if (joined.length > 0) {
      return joined;
    }
  }
  return "";
}

/**
 * Stateless LangChain model invocation returning only validated non-empty text.
 */
export async function invokeTextModel(systemPrompt, userPrompt) {
  const model = getModel();
  const result = await model.invoke([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt }
  ]);

  const text = extractResponseText(result);
  if (!text) {
    throw new Error("AI model returned an empty response.");
  }
  return text;
}
