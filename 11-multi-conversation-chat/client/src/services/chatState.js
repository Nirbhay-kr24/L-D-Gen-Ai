export function createChatRecord(id = crypto.randomUUID()) {
  return {
    id,
    title: "New chat",
    messages: []
  };
}

export function deriveChatTitle(prompt) {
  const clean = prompt.trim().replace(/\s+/g, " ");
  if (clean.length <= 42) return clean;
  return `${clean.slice(0, 42)}…`;
}

/**
 * Immutably appends a completed user + assistant turn to `originatingChatId`.
 * Sets the chat title from the first message without calling an LLM.
 */
export function appendCompletedTurn(chatsById, originatingChatId, userPrompt, assistantResponse) {
  const target = chatsById[originatingChatId];
  if (!target) {
    return chatsById;
  }

  const isFirstTurn = target.messages.length === 0;
  return {
    ...chatsById,
    [originatingChatId]: {
      ...target,
      title: isFirstTurn && target.title === "New chat" ? deriveChatTitle(userPrompt) : target.title,
      messages: [
        ...target.messages,
        { role: "user", content: userPrompt },
        { role: "assistant", content: assistantResponse }
      ]
    }
  };
}

/**
 * Immutably removes a chat from local UI state and ensures at least one active chat exists.
 */
export function removeChatRecord(chatsById, chatId, activeChatId) {
  const remainingEntries = Object.entries(chatsById).filter(([id]) => id !== chatId);
  if (remainingEntries.length === 0) {
    const fresh = createChatRecord();
    return {
      chatsById: { [fresh.id]: fresh },
      nextActiveId: fresh.id
    };
  }

  const nextChats = Object.fromEntries(remainingEntries);
  const nextActiveId = activeChatId === chatId ? remainingEntries[0][0] : activeChatId;
  return {
    chatsById: nextChats,
    nextActiveId
  };
}
