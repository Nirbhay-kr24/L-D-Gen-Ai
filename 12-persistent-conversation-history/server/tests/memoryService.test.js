import test from "node:test";
import assert from "node:assert/strict";
import { deriveConversationTitle } from "../src/services/memoryService.js";
import {
  UpstreamModelError,
  handlePersistentTutorTurn
} from "../src/services/tutorService.js";

test("deriveConversationTitle normalizes whitespace and truncates to 100 chars", () => {
  const short = deriveConversationTitle("  Explain   closures in JS  ");
  assert.equal(short, "Explain closures in JS");

  const long = deriveConversationTitle("x".repeat(150));
  assert.equal(long.length, 100);
});

test("handlePersistentTutorTurn assembles chronological history and persists after success", async () => {
  const stored = [];
  let modelMessages = null;

  const result = await handlePersistentTutorTurn(
    { conversationId: "chat-1", prompt: "Simplify the previous example" },
    {
      loadHistory: async () => [
        { role: "user", content: "Explain closures" },
        { role: "assistant", content: "A closure captures lexical scope." }
      ],
      invokeModel: async (messages) => {
        modelMessages = messages;
        return "Here is a shorter closure example.";
      },
      persistTurn: async (id, prompt, reply) => {
        stored.push({ id, prompt, reply });
      }
    }
  );

  assert.equal(result.conversationId, "chat-1");
  assert.equal(result.response, "Here is a shorter closure example.");
  assert.deepEqual(
    modelMessages.map((m) => m.role),
    ["system", "user", "assistant", "user"]
  );
  assert.equal(stored.length, 1);
  assert.equal(stored[0].prompt, "Simplify the previous example");
});

test("handlePersistentTutorTurn throws UpstreamModelError (502) and skips DB write on provider failure", async () => {
  let persisted = false;

  await assert.rejects(
    () =>
      handlePersistentTutorTurn(
        { conversationId: "chat-1", prompt: "Explain promises" },
        {
          loadHistory: async () => [],
          invokeModel: async () => {
            throw new Error("Gemini timeout");
          },
          persistTurn: async () => {
            persisted = true;
          }
        }
      ),
    (err) => err instanceof UpstreamModelError && err.statusCode === 502
  );

  assert.equal(persisted, false);
});

test("handlePersistentTutorTurn throws UpstreamModelError (502) on empty model output", async () => {
  let persisted = false;

  await assert.rejects(
    () =>
      handlePersistentTutorTurn(
        { conversationId: "chat-1", prompt: "Explain promises" },
        {
          loadHistory: async () => [],
          invokeModel: async () => "   ",
          persistTurn: async () => {
            persisted = true;
          }
        }
      ),
    (err) => err instanceof UpstreamModelError && err.statusCode === 502
  );

  assert.equal(persisted, false);
});
