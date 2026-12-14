import { TUTOR_SYSTEM_PROMPT } from "../prompts/tutorPrompt.js";
import { invokeTutorModel } from "./llmService.js";
import { memoryStore as defaultMemoryStore } from "./memoryService.js";

export async function handleTutorTurn(
  { conversationId, prompt },
  { memoryStore = defaultMemoryStore, invokeModel = invokeTutorModel } = {}
) {
  const history = memoryStore.getHistory(conversationId);
  const messages = [
    { role: "system", content: TUTOR_SYSTEM_PROMPT },
    ...history,
    { role: "user", content: prompt }
  ];

  console.log(
    `[Tutor Chat] conversationId=${JSON.stringify(conversationId)} priorMessages=${history.length} modelInputCount=${messages.length}`
  );

  const response = await invokeModel(messages);
  const trimmed = typeof response === "string" ? response.trim() : "";
  if (!trimmed) {
    throw new Error("AI model returned an empty response.");
  }

  memoryStore.appendTurn(conversationId, prompt, trimmed);
  return { conversationId, response: trimmed };
}
