import { TUTOR_SYSTEM_PROMPT } from "../prompts/tutorPrompt.js";
import { invokeTutorModel } from "./llmService.js";
import {
  getConversationHistory,
  saveCompletedTurn
} from "./memoryService.js";

export class UpstreamModelError extends Error {
  constructor(message) {
    super(message);
    this.name = "UpstreamModelError";
    this.statusCode = 502;
  }
}

export async function handlePersistentTutorTurn(
  { conversationId, prompt },
  {
    loadHistory = getConversationHistory,
    invokeModel = invokeTutorModel,
    persistTurn = saveCompletedTurn
  } = {}
) {
  const history = await loadHistory(conversationId);

  const messages = [
    { role: "system", content: TUTOR_SYSTEM_PROMPT },
    ...history,
    { role: "user", content: prompt }
  ];

  console.log(
    `[Persistent Tutor] conversationId=${JSON.stringify(conversationId)} priorMessages=${history.length} modelInputCount=${messages.length}`
  );

  let responseText;
  try {
    responseText = await invokeModel(messages);
  } catch (error) {
    throw new UpstreamModelError(error?.message || "AI provider failed.");
  }

  const trimmed = typeof responseText === "string" ? responseText.trim() : "";
  if (!trimmed) {
    throw new UpstreamModelError("AI model returned an empty response.");
  }

  await persistTurn(conversationId, prompt, trimmed);
  return { conversationId, response: trimmed };
}
