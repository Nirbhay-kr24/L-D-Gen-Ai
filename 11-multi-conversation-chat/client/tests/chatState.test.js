import test from "node:test";
import assert from "node:assert/strict";
import {
  appendCompletedTurn,
  createChatRecord,
  deriveChatTitle,
  removeChatRecord
} from "../src/services/chatState.js";

test("createChatRecord generates unique UUIDs and empty message lists", () => {
  const a = createChatRecord();
  const b = createChatRecord();
  assert.notEqual(a.id, b.id);
  assert.deepEqual(a.messages, []);
  assert.equal(a.title, "New chat");
});

test("appendCompletedTurn routes reply to originatingChatId and derives first-message title", () => {
  const a = createChatRecord("uuid-a");
  const b = createChatRecord("uuid-b");
  const chats = { [a.id]: a, [b.id]: b };

  const updated = appendCompletedTurn(
    chats,
    "uuid-a",
    "Explain React hooks in simple terms",
    "Hooks let function components use state and lifecycle features."
  );

  assert.equal(updated["uuid-a"].messages.length, 2);
  assert.equal(updated["uuid-a"].title, "Explain React hooks in simple terms");
  assert.equal(updated["uuid-b"].messages.length, 0);
  assert.equal(updated["uuid-b"].title, "New chat");
});

test("deriveChatTitle truncates long prompts cleanly", () => {
  const longPrompt = "A".repeat(60);
  const title = deriveChatTitle(longPrompt);
  assert.equal(title.length, 43);
  assert.ok(title.endsWith("…"));
});

test("removeChatRecord deletes target chat and creates a fresh one if empty", () => {
  const a = createChatRecord("uuid-a");
  const res = removeChatRecord({ "uuid-a": a }, "uuid-a", "uuid-a");
  assert.equal(Object.keys(res.chatsById).length, 1);
  assert.notEqual(res.nextActiveId, "uuid-a");
});
