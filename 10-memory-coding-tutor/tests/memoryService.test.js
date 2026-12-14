import test from "node:test";
import assert from "node:assert/strict";
import { ConversationMemoryStore } from "../src/services/memoryService.js";
import { handleTutorTurn } from "../src/services/tutorService.js";

test("ConversationMemoryStore isolates histories by conversationId", () => {
  const store = new ConversationMemoryStore();

  assert.deepEqual(store.getHistory("chat-a"), []);

  store.appendTurn("chat-a", "My preferred language is JavaScript.", "Got it, JavaScript!");
  store.appendTurn("chat-b", "My preferred language is Python.", "Got it, Python!");

  const historyA = store.getHistory("chat-a");
  const historyB = store.getHistory("chat-b");

  assert.equal(historyA.length, 2);
  assert.equal(historyB.length, 2);
  assert.match(historyA[0].content, /JavaScript/);
  assert.match(historyB[0].content, /Python/);

  // Returned copy should not mutate internal store
  historyA.push({ role: "user", content: "tampered" });
  assert.equal(store.getHistory("chat-a").length, 2);
});

test("clearConversation deletes only the targeted conversationId", () => {
  const store = new ConversationMemoryStore();
  store.appendTurn("chat-a", "Prompt A", "Answer A");
  store.appendTurn("chat-b", "Prompt B", "Answer B");

  const removed = store.clearConversation("chat-a");
  assert.equal(removed, true);
  assert.equal(store.hasConversation("chat-a"), false);
  assert.deepEqual(store.getHistory("chat-a"), []);

  // Chat B remains intact
  assert.equal(store.hasConversation("chat-b"), true);
  assert.equal(store.getHistory("chat-b").length, 2);
});

test("handleTutorTurn assembles [system, ...history, currentUser] in chronological order", async () => {
  const store = new ConversationMemoryStore();
  const capturedInputs = [];
  const silentLogger = { log: () => {} };

  const fakeModel = async (messages) => {
    capturedInputs.push(messages);
    return `Reply #${capturedInputs.length}`;
  };

  await handleTutorTurn(
    { conversationId: "chat-1", prompt: "First question" },
    { memoryStore: store, invokeModel: fakeModel, logger: silentLogger }
  );

  await handleTutorTurn(
    { conversationId: "chat-1", prompt: "Simplify the previous example" },
    { memoryStore: store, invokeModel: fakeModel, logger: silentLogger }
  );

  assert.equal(capturedInputs[0].length, 2);
  assert.equal(capturedInputs[0][0].role, "system");
  assert.equal(capturedInputs[0][1].role, "user");
  assert.equal(capturedInputs[0][1].content, "First question");

  assert.equal(capturedInputs[1].length, 4);
  assert.deepEqual(
    capturedInputs[1].map((m) => m.role),
    ["system", "user", "assistant", "user"]
  );
  assert.equal(capturedInputs[1][1].content, "First question");
  assert.equal(capturedInputs[1][2].content, "Reply #1");
  assert.equal(capturedInputs[1][3].content, "Simplify the previous example");
});

test("handleTutorTurn leaves history unchanged when model fails or returns empty", async () => {
  const store = new ConversationMemoryStore();
  const silentLogger = { log: () => {} };

  store.appendTurn("chat-1", "Initial turn", "Initial reply");

  await assert.rejects(
    () =>
      handleTutorTurn(
        { conversationId: "chat-1", prompt: "Follow-up that fails" },
        {
          memoryStore: store,
          invokeModel: async () => {
            throw new Error("Upstream 502");
          },
          logger: silentLogger
        }
      ),
    /Upstream 502/
  );

  await assert.rejects(
    () =>
      handleTutorTurn(
        { conversationId: "chat-1", prompt: "Follow-up returning empty" },
        {
          memoryStore: store,
          invokeModel: async () => "   ",
          logger: silentLogger
        }
      ),
    /empty response/i
  );

  // Only the original successful turn remains
  assert.equal(store.getHistory("chat-1").length, 2);
});
