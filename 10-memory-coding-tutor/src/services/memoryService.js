/**
 * In-memory conversation store keyed by conversationId using a JavaScript Map.
 * Note: Stored in process memory only; all histories are lost on server restart.
 */
export class ConversationMemoryStore {
  constructor() {
    this.conversations = new Map();
  }

  /**
   * Returns a shallow copy of the chronological { role, content } message list
   * for a conversationId, or an empty array if unseen.
   */
  getHistory(conversationId) {
    if (!this.conversations.has(conversationId)) {
      return [];
    }
    return [...this.conversations.get(conversationId)];
  }

  /**
   * Appends a completed user + assistant turn in chronological order.
   */
  appendTurn(conversationId, userPrompt, assistantResponse) {
    const existing = this.conversations.get(conversationId) || [];
    const updated = [
      ...existing,
      { role: "user", content: userPrompt },
      { role: "assistant", content: assistantResponse }
    ];
    this.conversations.set(conversationId, updated);
    return updated.length;
  }

  /**
   * Clears a single conversation without affecting any other conversation.
   */
  clearConversation(conversationId) {
    return this.conversations.delete(conversationId);
  }

  hasConversation(conversationId) {
    return this.conversations.has(conversationId);
  }

  size() {
    return this.conversations.size;
  }
}

export const memoryStore = new ConversationMemoryStore();
