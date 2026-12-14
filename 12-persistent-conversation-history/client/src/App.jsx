import React, { useEffect, useState } from "react";
import { api } from "./services/api.js";

function createLocalDraftChat() {
  return {
    id: crypto.randomUUID(),
    title: "New chat",
    messages: [],
    loaded: true,
    persisted: false
  };
}

export default function App() {
  const [chatsById, setChatsById] = useState({});
  const [activeChatId, setActiveChatId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadInitialConversations() {
      try {
        const list = await api("/conversations");
        if (cancelled) return;

        if (!Array.isArray(list) || list.length === 0) {
          const fresh = createLocalDraftChat();
          setChatsById({ [fresh.id]: fresh });
          setActiveChatId(fresh.id);
          return;
        }

        const mapped = {};
        for (const item of list) {
          mapped[item.id] = {
            id: item.id,
            title: item.title,
            updatedAt: item.updatedAt,
            messages: [],
            loaded: false,
            persisted: true
          };
        }
        setChatsById(mapped);
        setActiveChatId(list[0].id);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load saved conversations.");
          const fresh = createLocalDraftChat();
          setChatsById({ [fresh.id]: fresh });
          setActiveChatId(fresh.id);
        }
      } finally {
        if (!cancelled) {
          setLoadingList(false);
        }
      }
    }

    loadInitialConversations();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeChat = chatsById[activeChatId];

  // Load persisted messages when switching to a saved conversation that isn't loaded yet.
  useEffect(() => {
    if (!activeChatId || !activeChat || activeChat.loaded || !activeChat.persisted) {
      return;
    }

    let cancelled = false;
    setLoadingMessages(true);
    setError("");

    api(`/conversations/${encodeURIComponent(activeChatId)}/messages`)
      .then((data) => {
        if (cancelled) return;
        setChatsById((prev) => ({
          ...prev,
          [activeChatId]: {
            ...prev[activeChatId],
            messages: data.messages || [],
            loaded: true
          }
        }));
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Failed to load conversation messages.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingMessages(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeChatId, activeChat]);

  function handleNewChat() {
    if (pending) return;
    const fresh = createLocalDraftChat();
    setChatsById((prev) => ({ [fresh.id]: fresh, ...prev }));
    setActiveChatId(fresh.id);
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

    const originatingId = activeChatId;
    setPending(true);
    setError("");

    try {
      const data = await api("/tutor/chat", "POST", {
        conversationId: originatingId,
        prompt: trimmed
      });

      setChatsById((prev) => {
        const target = prev[originatingId];
        if (!target) return prev;
        const isFirst = !target.persisted && target.messages.length === 0;
        return {
          ...prev,
          [originatingId]: {
            ...target,
            title: isFirst ? trimmed.replace(/\s+/g, " ").slice(0, 100) : target.title,
            persisted: true,
            loaded: true,
            updatedAt: new Date().toISOString(),
            messages: [
              ...target.messages,
              { role: "user", content: trimmed },
              { role: "assistant", content: data.response }
            ]
          }
        };
      });
      setPrompt("");
    } catch (err) {
      setError(err.message || "Request failed. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const chatList = Object.values(chatsById);

  return (
    <div className="layout">
      <aside>
        <div className="brand">
          StudyPilot <span>History</span>
        </div>
        <small>MONGODB PERSISTENT CHAT</small>

        <button
          type="button"
          className="new-chat-btn"
          disabled={pending}
          onClick={handleNewChat}
        >
          + New Chat
        </button>

        {loadingList && <small>Loading conversations…</small>}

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
                {chat.persisted ? "Saved in MongoDB" : "Unsaved draft"} · {chat.id.slice(0, 8)}
              </small>
            </button>
          ))}
        </nav>

        <footer>Persisted across restarts</footer>
      </aside>

      <main>
        <header className="chat-header">
          <div>
            <h1>{activeChat?.title || "New chat"}</h1>
            <small className="id-pill">
              conversationId: <code>{activeChatId}</code>
            </small>
          </div>
        </header>

        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}

        <section className="messages" aria-live="polite">
          {loadingMessages && <p className="status">Loading saved messages…</p>}
          {!loadingMessages && activeChat?.messages.length === 0 && (
            <p className="empty-state">
              Send a message to persist this conversation in MongoDB. Refreshing
              the browser or restarting the server will preserve its history.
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
            disabled={pending || loadingMessages}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button
            type="submit"
            disabled={pending || loadingMessages || !prompt.trim()}
          >
            {pending ? "Sending…" : "Send"}
          </button>
        </form>
      </main>
    </div>
  );
}
