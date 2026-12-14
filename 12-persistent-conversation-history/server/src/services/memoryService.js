import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

export function deriveConversationTitle(prompt) {
  return prompt.trim().replace(/\s+/g, " ").slice(0, 100);
}

/**
 * Fetches chronological { role, content } history for a conversationId
 * using lean objects and deterministic _id tie-breaking.
 */
export async function getConversationHistory(conversationId) {
  const docs = await Message.find({ conversationId })
    .sort({ createdAt: 1, _id: 1 })
    .select({ role: 1, content: 1, _id: 0 })
    .lean();

  return docs.map((doc) => ({
    role: doc.role,
    content: doc.content
  }));
}

/**
 * Upserts conversation metadata (retaining the original first-prompt title)
 * and persists the completed user + assistant messages.
 * Note: Two sequential writes are not atomic across collections without a DB transaction.
 */
export async function saveCompletedTurn(conversationId, userPrompt, assistantResponse) {
  const title = deriveConversationTitle(userPrompt);

  await Conversation.findOneAndUpdate(
    { _id: conversationId },
    {
      $setOnInsert: { _id: conversationId, title },
      $set: { updatedAt: new Date() }
    },
    { upsert: true, new: true }
  );

  await Message.insertMany([
    { conversationId, role: "user", content: userPrompt },
    { conversationId, role: "assistant", content: assistantResponse }
  ]);
}

/**
 * Lists all saved conversations sorted most recently updated first.
 */
export async function listAllConversations() {
  const docs = await Conversation.find()
    .sort({ updatedAt: -1, _id: 1 })
    .select({ _id: 1, title: 1, updatedAt: 1 })
    .lean();

  return docs.map((doc) => ({
    id: doc._id,
    title: doc.title,
    updatedAt: doc.updatedAt
  }));
}

/**
 * Retrieves chronological messages for an existing conversation, or null if not found.
 */
export async function getConversationWithMessages(conversationId) {
  const exists = await Conversation.exists({ _id: conversationId });
  if (!exists) {
    return null;
  }
  const messages = await getConversationHistory(conversationId);
  return { conversationId, messages };
}
