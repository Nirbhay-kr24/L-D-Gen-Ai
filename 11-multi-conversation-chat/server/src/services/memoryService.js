export class ConversationMemoryStore {
  constructor() {
    this.conversations = new Map();
  }

  getHistory(conversationId) {
    if (!this.conversations.has(conversationId)) {
      return [];
    }
    return [...this.conversations.get(conversationId)];
  }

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

  clearConversation(conversationId) {
    return this.conversations.delete(conversationId);
  }
}

export const memoryStore = new ConversationMemoryStore();
