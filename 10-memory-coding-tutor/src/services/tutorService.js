import { TUTOR_SYSTEM_PROMPT } from "../prompts/tutorPrompt.js";
import { invokeTutorModel } from "./llmService.js";
import { memoryStore as defaultMemoryStore } from "./memoryService.js";

/**
 * Assembles [system, ...history, currentUser] without mutating history first.
 * Stores the completed turn ONLY after a successful non-empty model response.
 */
export async function handleTutorTurn(
  { conversationId, prompt },
  {
    memoryStore = defaultMemoryStore,
    invokeModel = invokeTutorModel,
    logger = console
  } = {}
) {
  const history = memoryStore.getHistory(conversationId);

  const messages = [
    { role: "system", content: TUTOR_SYSTEM_PROMPT },
    ...history,
    { role: "user", content: prompt }
  ];

  // Sanitized metadata log: never log credentials or private conversation text.
  logger.log(
    `[Tutor Chat] conversationId=${JSON.stringify(conversationId)} priorMessages=${history.length} modelInputCount=${messages.length}`
  );

  const response = await invokeModel(messages);
  if (typeof response !== "string" || response.trim().length === 0) {
    throw new Error("AI model returned an empty response.");
  }

  const trimmedResponse = response.trim();
  memoryStore.appendTurn(conversationId, prompt, trimmedResponse);

  return {
    conversationId,
    response: trimmedResponse
  };
}
