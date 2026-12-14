import { TUTOR_SYSTEM_PROMPT } from "../src/prompts/tutorPrompt.js";
import { ConversationMemoryStore } from "../src/services/memoryService.js";
import { handleTutorTurn } from "../src/services/tutorService.js";

function summarizeMessages(messages) {
  return messages.map((m, idx) => ({
    index: idx,
    role: m.role,
    preview: m.role === "system" ? "[TUTOR_SYSTEM_PROMPT]" : m.content
  }));
}

console.log("=== Stage 1: Stateless (system + current user only) ===");
const statelessTurn1 = [
  { role: "system", content: TUTOR_SYSTEM_PROMPT },
  { role: "user", content: "My preferred language is JavaScript." }
];
const statelessTurn2 = [
  { role: "system", content: TUTOR_SYSTEM_PROMPT },
  { role: "user", content: "Which language did I say?" }
];
console.log("Turn 1 model input:", summarizeMessages(statelessTurn1));
console.log("Turn 2 model input (no prior memory):", summarizeMessages(statelessTurn2));

console.log("\n=== Stage 2: Single Shared Array (Cross-Conversation Leak) ===");
const globalSharedArray = [];
globalSharedArray.push({ role: "user", content: "[chat-A] My preferred language is JavaScript." });
globalSharedArray.push({ role: "assistant", content: "[chat-A] Noted: JavaScript." });
const chatBWithSharedArray = [
  { role: "system", content: TUTOR_SYSTEM_PROMPT },
  ...globalSharedArray,
  { role: "user", content: "[chat-B] What is my preferred language?" }
];
console.log(
  "Chat B model input (UNSAFE: sees Chat A history!):",
  summarizeMessages(chatBWithSharedArray)
);

console.log("\n=== Stage 3: Map Keyed by conversationId (Isolated & Atomic) ===");
const mapStore = new ConversationMemoryStore();
const captured = [];
const mockModel = async (messages) => {
  captured.push(messages);
  const lastUser = messages[messages.length - 1].content;
  return `Synthetic tutor reply to: "${lastUser}"`;
};
const silentLogger = { log: () => {} };

await handleTutorTurn(
  { conversationId: "chat-A", prompt: "My preferred language is JavaScript." },
  { memoryStore: mapStore, invokeModel: mockModel, logger: silentLogger }
);
await handleTutorTurn(
  { conversationId: "chat-B", prompt: "My preferred language is Python." },
  { memoryStore: mapStore, invokeModel: mockModel, logger: silentLogger }
);
await handleTutorTurn(
  { conversationId: "chat-A", prompt: "Which language did I choose?" },
  { memoryStore: mapStore, invokeModel: mockModel, logger: silentLogger }
);

console.log("Chat A Turn 2 model input (isolated):", summarizeMessages(captured[2]));

mapStore.clearConversation("chat-A");
await handleTutorTurn(
  { conversationId: "chat-A", prompt: "Do you remember my language?" },
  { memoryStore: mapStore, invokeModel: mockModel, logger: silentLogger }
);
await handleTutorTurn(
  { conversationId: "chat-B", prompt: "Do you still remember my language?" },
  { memoryStore: mapStore, invokeModel: mockModel, logger: silentLogger }
);

console.log("Chat A after clear (empty prior history):", summarizeMessages(captured[3]));
console.log("Chat B after clearing Chat A (unaffected):", summarizeMessages(captured[4]));
