import React, { useState } from "react";
import { api } from "./services/api.js";
import {
  appendCompletedTurn,
  createChatRecord,
  removeChatRecord
} from "./services/chatState.js";

function createInitialState() {
  const firstChat = createChatRecord();
  return {
    chatsById: { [firstChat.id]: firstChat },
    activeChatId: firstChat.id
  };
}

export default function App() {
  const [initial] = useState(createInitialState);
  const [chatsById, setChatsById] = useState(initial.chatsById);
  const [activeChatId, setActiveChatId] = useState(initial.activeChatId);
  const [prompt, setPrompt] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const chatList = Object.values(chatsById);
  const activeChat = chatsById[activeChatId];

  function handleNewChat() {
    if (pending) return;
    const nextChat = createChatRecord();
    setChatsById((prev) => ({ [nextChat.id]: nextChat, ...prev }));
    setActiveChatId(nextChat.id);
    setPrompt("");
    setError("");
  }

  function handleSelectChat(id) {
    if (pending || id === activeChatId) return;
    setActiveChatId(id);
    setError("");
  }

  async function handleSend(e) {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || pending || !activeChatId) return;

    // Capture originating conversationId before awaiting the network call.
    const originatingChatId = activeChatId;
    setPending(true);
    setError("");

    try {
      const data = await api("/tutor/chat", "POST", {
        conversationId: originatingChatId,
        prompt: trimmed
      });
      setChatsById((prev) =>
        appendCompletedTurn(prev, originatingChatId, trimmed, data.response)
      );
      setPrompt("");
    } catch (err) {
      setError(err.message || "Request failed. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function handleDeleteChat(id, alsoClearServer) {
    if (pending) return;
    setError("");

    if (alsoClearServer) {
      try {
        await api(`/tutor/conversations/${encodeURIComponent(id)}`, "DELETE");
      } catch (err) {
        setError(err.message || "Failed to clear server conversation.");
        return;
      }
    }

    const { chatsById: nextChats, nextActiveId } = removeChatRecord(
      chatsById,
      id,
      activeChatId
    );
    setChatsById(nextChats);
    setActiveChatId(nextActiveId);
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand">
          StudyPilot <span>Chat</span>
        </div>
        <small>MULTI-CONVERSATION WORKSPACE</small>

        <button
          type="button"
          className="new-chat-btn"
          disabled={pending}
          onClick={handleNewChat}
        >
          + New Chat
        </button>

        <nav aria-label="Conversations">
          {chatList.map((chat) => (
            <button
              key={chat.id}
              type="button"
              disabled={pending}
              className={chat.id === activeChatId ? "active" : ""}
              onClick={() => handleSelectChat(chat.id)}
            >
              <span className="chat-title">{chat.title}</span>
              <small className="chat-meta">
                {chat.messages.length / 2} turns · {chat.id.slice(0, 8)}
              </small>
            </button>
          ))}
        </nav>

        <footer>In-memory only · Resets on refresh</footer>
      </aside>

      <main>
        <header className="chat-header">
          <div>
            <h1>{activeChat?.title || "New chat"}</h1>
            <small className="id-pill">
              conversationId: <code>{activeChatId}</code>
            </small>
          </div>
          <div className="actions">
            <button
              type="button"
              className="secondary"
              disabled={pending}
              onClick={() => handleDeleteChat(activeChatId, false)}
              title="Removes this chat from React UI state only; server RAM still holds it until cleared or restarted."
            >
              Clear Local
            </button>
            <button
              type="button"
              className="danger"
              disabled={pending}
              onClick={() => handleDeleteChat(activeChatId, true)}
              title="Calls DELETE /api/tutor/conversations/:id and removes from React UI state."
            >
              Delete Local &amp; Server
            </button>
          </div>
        </header>

        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}

        <section className="messages" aria-live="polite">
          {activeChat?.messages.length === 0 && (
            <p className="empty-state">
              Start a conversation for this topic. Switching or creating a New Chat
              uses a separate UUID so topics never mix.
            </p>
          )}
          {activeChat?.messages.map((msg, idx) => (
            <div
              key={idx}
              className={`bubble ${msg.role === "user" ? "user" : "assistant"}`}
            >
              <strong>{msg.role === "user" ? "You" : "Tutor"}</strong>
              <p>{msg.content}</p>
            </div>
          ))}
          {pending && (
            <p role="status" className="status">
              Waiting for assistant reply…
            </p>
          )}
        </section>

        <form className="composer" onSubmit={handleSend}>
          <input
            type="text"
            placeholder="Ask a question in this conversation..."
            value={prompt}
            disabled={pending}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button type="submit" disabled={pending || !prompt.trim()}>
            {pending ? "Sending…" : "Send"}
          </button>
        </form>
      </main>
    </div>
  );
}
